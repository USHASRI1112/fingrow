import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import FinancialReport from "../Components/Report/FinancialReport";
import { UserContext } from "../Context";
import { API_URL } from "../API";
import { MemoryRouter } from "react-router-dom";

global.fetch = jest.fn();

describe("FinancialReport Component", () => {
    const mockSetUser = jest.fn();
    const renderComponent = (user:any) => {
        render(
            <UserContext.Provider
                value={{
                    user: user,
                    setUser: mockSetUser,
                    transactions: [],
                    setTransactions: jest.fn(),
                }}
            >
                <MemoryRouter>
                    <FinancialReport />
                </MemoryRouter>
            </UserContext.Provider>
        );
    };

    beforeEach(() => {
        jest.resetAllMocks();
    });
    test("renders 'No User Context' when no user is present", () => {
        renderComponent(null);
        expect(screen.getByText("No User Context")).toBeInTheDocument();
    });

    test("renders report type dropdown and form fields", () => {
        renderComponent(mockSetUser);
        expect(screen.getByText("Select a report")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Generate Report" })).toBeInTheDocument();
    });

    test("alerts when no report type is selected and 'Generate Report' is clicked", () => {
        renderComponent(mockSetUser)
        window.alert = jest.fn();
        fireEvent.click(screen.getByRole("button", { name: "Generate Report" }));
        expect(window.alert).toHaveBeenCalledWith("Please fill in all fields.");
    });

    test("fetches Income/Expenses report and displays results", async () => {
        renderComponent(mockSetUser);
        (fetch as jest.Mock).mockResolvedValueOnce({
            ok: true,
            json: async () => ({
                totalIncome: 1000,
                totalExpenses: 500,
                income: [{ trasactionName:"milk",title: "Dairy" }],
                expenses: [{ title: "Groceries" }],
            }),
        });

        fireEvent.change(screen.getByLabelText("Report Type"), {
            target: { value: "Income/Expenses" },
        });
        fireEvent.change(screen.getByTestId("startDate"), {
            target: { value: "2024-10-01" },
        });
        fireEvent.change(screen.getByTestId("endDate"), {
            target: { value: "2024-10-21" },
        });
        fireEvent.click(screen.getByRole("button", { name: "Generate Report" }));
        await waitFor(() => {
            expect(screen.getByText("Total Income in provided duration: 1000")).toBeInTheDocument();
            expect(screen.getByText("Total Expenses in provided duration: 500")).toBeInTheDocument();
            expect(screen.getByText("Credit transactions")).toBeInTheDocument();
            expect(screen.getByText("Debit transactions")).toBeInTheDocument();
        });
    });
});
