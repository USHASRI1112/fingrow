import { FormEvent, useState } from "react";
import { ApiError, request } from "../../API";
import { IncomeEntry, localDate } from "./overview";
import styles from "./Dashboard.module.css";

export default function IncomeForm({ entry, token, onClose, onSaved, onSessionExpired }: {
    entry: IncomeEntry | null;
    token: string;
    onClose: () => void;
    onSaved: () => void;
    onSessionExpired: () => void;
}) {
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        setError("");
        setSaving(true);
        try {
            await request(entry ? `income/${entry._id}` : "income", {
                method: entry ? "PUT" : "POST",
                body: JSON.stringify({
                    name: String(fields.get("name") ?? "").trim(),
                    amount: Number(fields.get("amount")),
                    date: fields.get("date"),
                    revision: entry?.revision,
                }),
            }, token);
            onSaved();
        } catch (error) {
            if (error instanceof ApiError && error.status === 401) onSessionExpired();
            else setError(error instanceof Error ? error.message : "Could not save income.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <section className={styles.panel} aria-labelledby="income-form-title">
            <div className={styles.panelHeading}>
                <h2 id="income-form-title">{entry ? "Edit income" : "Record income"}</h2>
                <button type="button" className={styles.secondary} onClick={onClose} disabled={saving}>Cancel</button>
            </div>
            <form className={styles.entryForm} onSubmit={submit}>
                <label>Income source<input name="name" required maxLength={100} defaultValue={entry?.name} placeholder="e.g. Salary" autoFocus /></label>
                <label>Amount (₹)<input name="amount" type="number" min="0.01" step="0.01" required defaultValue={entry?.amount} /></label>
                <label>Date received<input name="date" type="date" required defaultValue={entry?.date.slice(0, 10) ?? localDate()} /></label>
                <button type="submit" className={styles.primary} disabled={saving}>{saving ? "Saving…" : "Save income"}</button>
                {error && <p role="alert" className={styles.error}>{error}</p>}
            </form>
        </section>
    );
}
