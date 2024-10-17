import {
    render,
    screen,
    fireEvent,
    act,
    waitFor,
} from "@testing-library/react";
import FiveTransactions from "../Components/FiveTransactions/FiveTransactions";
import { UserContext } from "../Context";
import { MemoryRouter } from "react-router-dom";
import { API_URL } from "../API";

const mockTransactions = [
    {
        transactionName: "Salary",
        title: "Monthly salary payment",
        date: "2023-01-05T00:00:00.000Z",
        type: "credit",
        amount: 1000,
    },
    {
        transactionName: "Grocery",
        title: "Weekly grocery shopping",
        date: "2023-01-06T00:00:00.000Z",
        type: "debit",
        amount: 200,
    },
];

const user = {
    name: "Usha",
    password: "1234",
    totalIncome: 20000,
    balance: 10000,
};

describe("FiveTransactions Component", () => {
    const mockSetUser = jest.fn();
    const mockSetTransactions = jest.fn();
    const renderComponent = (transactions: any) => {
        // const user={name:"Usha",password:"1234",totalIncome:20000,balance:10000}
        render(
            <UserContext.Provider
                value={{
                    user: user,
                    setUser: mockSetUser,
                    transactions: transactions,
                    setTransactions: mockSetTransactions,
                }}
            >
                <MemoryRouter>
                    <FiveTransactions />
                </MemoryRouter>
            </UserContext.Provider>
        );
    };

    beforeEach(() => {
        jest.resetAllMocks();
        window.alert = jest.fn();
        global.fetch = jest.fn();
    });

    it('should render "No recent Transactions Found" when transactions state is an empty array', async () => {
        renderComponent([]);
        (fetch as jest.Mock).mockResolvedValue({
            ok: true,
            json: async () => [],
        });
        await waitFor(() => {
            expect(fetch).toHaveBeenCalledWith(
                `${API_URL}/getTransactions/${user.name}`
            );
            expect(
                screen.getByText("No recent Transactions Found")
            ).toBeInTheDocument();
        });
    });

    it("Should hit the respective url to get the transactions", async () => {
        renderComponent(mockTransactions);
        (fetch as jest.Mock).mockResolvedValue({
            ok: true,
            json: async () => mockTransactions,
        });

        await waitFor(() => {
            expect(fetch).toHaveBeenCalledWith(
                `${API_URL}/getTransactions/${user.name}`
            );
        });
    });

    it("should not display a list of transactions when data is not fetched", async () => {
        renderComponent(mockTransactions);
        (fetch as jest.Mock).mockResolvedValue({
            ok:false,
            json: async () => [],
        });
        await waitFor(() => {
            expect(fetch).toHaveBeenCalledWith(
                `${API_URL}/getTransactions/${user.name}`
            );
            expect(window.alert).toHaveBeenCalledWith(expect.stringContaining("Error fetching Transactions"));
        });
    });
});
