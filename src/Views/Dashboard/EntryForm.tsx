import { FormEvent, useState } from "react";
import { ApiError, request } from "../../API";
import Dropdown from "../../Components/Dropdown/Dropdown";
import { localDate, Overview } from "./overview";
import styles from "./Dashboard.module.css";

export type EntryKind = "transaction" | "budget" | "savings";

const titles: Record<EntryKind, string> = {
    transaction: "Record a transaction",
    budget: "Create a budget",
    savings: "Create a savings goal",
};

export default function EntryForm({ kind, username, token, overview, onSaved, onClose, onSessionExpired }: {
    kind: EntryKind;
    username: string;
    token: string;
    overview: Overview;
    onSaved: () => void;
    onClose: () => void;
    onSessionExpired: () => void;
}) {
    const [variant, setVariant] = useState<"budget" | "saving">("budget");
    const [category, setCategory] = useState<string | null>(null);
    const [categoryInvalid, setCategoryInvalid] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const isTransaction = kind === "transaction";
    const categories = variant === "budget" ? overview.budgets : overview.goals;

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        const title = isTransaction ? category ?? "" : String(fields.get("title") ?? "").trim();
        const amount = Number(fields.get("amount"));
        const name = String(fields.get("name") ?? "").trim();
        if (isTransaction && !categories.some(item => item.title === title)) {
            setCategoryInvalid(true);
            setError(variant === "budget" ? "Choose a budget category." : "Choose a savings goal.");
            return;
        }
        if (!title || !Number.isFinite(amount) || amount <= 0 || (isTransaction && !name)) {
            setError("Enter a name and an amount greater than zero.");
            return;
        }
        setSubmitting(true);
        setError("");
        try {
            await request(`${kind}/${encodeURIComponent(username)}`, {
                method: "POST",
                body: JSON.stringify(isTransaction ? {
                    transactionName: name, category: title, amount, on: variant, date: fields.get("date"),
                } : { title, target: amount }),
            }, token);
            onSaved();
        } catch (error) {
            if (error instanceof ApiError && error.status === 401) onSessionExpired();
            else setError(error instanceof Error ? error.message : "Could not save the entry.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <section className={styles.panel} aria-labelledby="entry-title">
            <div className={styles.panelHeading}>
                <h2 id="entry-title">{titles[kind]}</h2>
                <button type="button" className={styles.secondary} onClick={onClose} disabled={submitting}>Cancel</button>
            </div>
            <form className={styles.entryForm} onSubmit={submit}>
                {isTransaction && <>
                    <label>Transaction name<input name="name" required maxLength={100} placeholder="e.g. Weekly groceries" autoFocus /></label>
                    <Dropdown<"budget" | "saving">
                        label="Type"
                        value={variant}
                        disabled={submitting}
                        options={[
                            { value: "budget", label: "Expense" },
                            { value: "saving", label: "Savings contribution" },
                        ]}
                        onChange={nextVariant => {
                            if (nextVariant === variant) return;
                            setVariant(nextVariant);
                            setCategory(null);
                            setCategoryInvalid(false);
                            setError("");
                        }}
                    />
                </>}
                {isTransaction ?
                    <Dropdown
                        label={variant === "budget" ? "Budget category" : "Savings goal"}
                        value={category}
                        options={categories.map(item => ({ value: item.title, label: item.title }))}
                        placeholder={categories.length ? "Choose a category" : "Create a budget or goal first"}
                        disabled={submitting}
                        required
                        invalid={categoryInvalid}
                        onChange={nextCategory => {
                            setCategory(nextCategory);
                            setCategoryInvalid(false);
                            setError("");
                        }}
                    /> :
                    <label>{kind === "budget" ? "Category name" : "Goal name"}<input name="title" required maxLength={100} autoFocus /></label>}
                <label>{isTransaction ? "Amount (₹)" : "Target (₹)"}<input name="amount" type="number" min="0.01" step="0.01" required /></label>
                {isTransaction && <label>Date<input name="date" type="date" required defaultValue={localDate()} max={localDate()} /></label>}
                <button type="submit" disabled={submitting || (isTransaction && !categories.length)} className={styles.primary}>
                    {submitting ? "Saving…" : "Save"}
                </button>
                {error && <p className={styles.error} role="alert">{error}</p>}
            </form>
        </section>
    );
}
