import { fireEvent, render, screen } from "@testing-library/react";
import { ApiError, request } from "../API";
import { UserContext, UserProvider } from "../Context";
import Dashboard from "../Views/Dashboard/Dashboard";
import { ProgressList } from "../Views/Dashboard/OverviewPanels";
import EntryForm from "../Views/Dashboard/EntryForm";

jest.mock("../API", () => ({ ...jest.requireActual("../API"), request: jest.fn() }));
const api = request as jest.MockedFunction<typeof request>;

describe("FinGrow dashboard", () => {
    beforeEach(() => {
        api.mockReset();
        sessionStorage.clear();
    });

    it("restores a browser session and clears it when the API rejects the token", async () => {
        sessionStorage.setItem("fingrow.session", JSON.stringify({
            name: "Sam", balance: 600, totalIncome: 750, token: "previous-session",
        }));
        api.mockRejectedValueOnce(new ApiError("Sign in again to continue.", 401));

        render(<UserProvider><Dashboard /></UserProvider>);

        expect(await screen.findByText("Your session expired. Sign in to continue.")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Sign in" })).toBeInTheDocument();
        expect(api).toHaveBeenCalledWith("overview?days=30", expect.anything(), "previous-session");
        expect(sessionStorage.getItem("fingrow.session")).toBeNull();
    });

    it("shows partial savings progress without rounding an unfinished goal to 100%", () => {
        render(<ProgressList savings items={[{ title: "Trip", target: 1000, amount: 999.5 }]} />);
        expect(screen.getByText("99.95%")).toBeInTheDocument();
        expect(screen.getByText("₹0.5 to go")).toBeInTheDocument();
        const progress = screen.getByRole("progressbar", { name: "Trip progress" });
        expect(progress).toHaveAttribute("max", "1000");
        expect(progress).toHaveAttribute("value", "999.5");
    });

    it("offers sign-in when opened without a session", () => {
        render(<Dashboard />);
        expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/");
        expect(api).not.toHaveBeenCalled();
    });

    it("submits the chosen savings goal and requires a new selection after changing type", async () => {
        api.mockResolvedValueOnce("Saved");
        const onSaved = jest.fn();
        render(<EntryForm kind="transaction" username="Sam" token="session" onSaved={onSaved}
            onClose={jest.fn()} onSessionExpired={jest.fn()} overview={{
                balance: 600, spent: 100, saved: 50, trend: [], recent: [], findings: [], topCategories: [],
                budgets: [{ title: "Food", target: 200, spent: 100 }],
                goals: [{ title: "Trip", target: 350, current: 50 }], aiEnabled: false,
            }} />);

        function choose(label: string, option: string) {
            fireEvent.click(screen.getByRole("combobox", { name: label }));
            fireEvent.click(screen.getByRole("option", { name: option }));
        }

        choose("Budget category", "Food");
        choose("Type", "Savings contribution");
        fireEvent.change(screen.getByLabelText("Transaction name"), { target: { value: "Set aside" } });
        fireEvent.change(screen.getByLabelText("Amount (₹)"), { target: { value: "25" } });
        fireEvent.click(screen.getByRole("button", { name: "Save" }));
        expect(screen.getByRole("alert")).toHaveTextContent("Choose a savings goal.");
        expect(api).not.toHaveBeenCalled();

        choose("Savings goal", "Trip");
        fireEvent.click(screen.getByRole("button", { name: "Save" }));
        await screen.findByRole("button", { name: "Save" });
        expect(onSaved).toHaveBeenCalledTimes(1);
        expect(JSON.parse(String(api.mock.calls[0][1]?.body))).toMatchObject({
            transactionName: "Set aside", category: "Trip", on: "saving", amount: 25,
        });
    });

    it("opens an existing income entry and submits the updated amount", async () => {
        const overview = {
            balance: 600, spent: 100, saved: 50, budgets: [], goals: [], trend: [], recent: [],
            findings: [], topCategories: [], aiEnabled: false,
            incomeEntries: [{ _id: "income-id", revision: 0, name: "Salary", date: "2026-11-18T00:00:00Z", amount: 200 }],
        };
        api.mockResolvedValueOnce(overview).mockResolvedValueOnce("").mockResolvedValueOnce(overview);
        render(<UserContext.Provider value={{
            user: { name: "Sam", balance: 600, totalIncome: 750, token: "session" },
            setUser: jest.fn(), transactions: [], setTransactions: jest.fn(),
        }}><Dashboard /></UserContext.Provider>);

        fireEvent.click(screen.getByRole("button", { name: "Transactions" }));
        fireEvent.click(await screen.findByRole("button", { name: "Edit income: Salary" }));
        expect(screen.getByLabelText("Date received")).toHaveValue("2026-11-18");
        fireEvent.change(screen.getByLabelText("Amount (₹)"), { target: { value: "250" } });
        fireEvent.click(screen.getByRole("button", { name: "Save income" }));
        expect(await screen.findByText("Saved successfully.")).toBeInTheDocument();
        expect(api).toHaveBeenCalledWith("income/income-id", {
            method: "PUT",
            body: JSON.stringify({ name: "Salary", amount: 250, date: "2026-11-18", revision: 0 }),
        }, "session");
    });

    it("loads account activity and generates ideas only when requested", async () => {
        api.mockResolvedValueOnce({
            balance: 600, spent: 100, saved: 50, budgets: [], goals: [],
            trend: [], findings: ["Spending rose this period."], topCategories: [],
            recent: [{ _id: "first", on: "budget", title: "Food", amount: 100, date: "2026-11-18", transactionName: "Groceries" }],
            aiEnabled: true,
        }).mockResolvedValueOnce({ ideas: ["Review your grocery budget."] });

        render(<UserContext.Provider value={{
            user: { name: "Sam", balance: 600, totalIncome: 750, token: "session" },
            setUser: jest.fn(), transactions: [], setTransactions: jest.fn(),
        }}><Dashboard /></UserContext.Provider>);

        expect(await screen.findByText("Groceries")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Transactions" }));
        fireEvent.change(screen.getByRole("searchbox"), { target: { value: "travel" } });
        expect(screen.getByText("No matching transactions.")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Insights" }));
        expect(api).toHaveBeenCalledTimes(1);
        fireEvent.click(screen.getByRole("button", { name: "Generate ideas" }));
        expect(await screen.findByText("Review your grocery budget.")).toBeInTheDocument();
        expect(api).toHaveBeenLastCalledWith("overview/ideas?days=30", { method: "POST" }, "session");
    });
});
