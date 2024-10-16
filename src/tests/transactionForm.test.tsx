import { render, screen, fireEvent } from "@testing-library/react";
import TransactionForm from "../Forms/TransactionForm";
import { UserContext } from "../Context";
import { MemoryRouter } from "react-router-dom";
import { API_URL } from "../API";


describe("TransactionForm Component", () => {
    const mockSetUser = jest.fn();
    const user = {name:"Usha",password:"1234",totalIncome:20000,balance:10000}
    const renderComponent = () => {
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
                    <TransactionForm />
                </MemoryRouter>
            </UserContext.Provider>
        );
    };

    beforeEach(() => {
        jest.resetAllMocks();
    });

    it("should render all input fields and the button", () => {
        renderComponent();

        expect(screen.getByPlaceholderText("Transaction Name")).toBeInTheDocument();
        expect(screen.getByPlaceholderText("Amount")).toBeInTheDocument();
        expect(screen.getByPlaceholderText("Variant")).toBeInTheDocument();
        expect(screen.getByPlaceholderText("Category")).toBeInTheDocument();
        expect(screen.getByPlaceholderText("Date")).toBeInTheDocument();
        expect(screen.getByText("Add")).toBeInTheDocument();
    });

    it("should update input values on change", () => {
        renderComponent();

        fireEvent.change(screen.getByPlaceholderText("Transaction Name"), { target: { value: "Groceries" } });
        fireEvent.change(screen.getByPlaceholderText("Amount"), { target: { value: "50"} });
        fireEvent.change(screen.getByPlaceholderText("Variant"), { target: { value: "Debit" } });
        fireEvent.change(screen.getByPlaceholderText("Category"), { target: { value: "Food" } });
        fireEvent.change(screen.getByPlaceholderText("Date"), { target: { value: "2024-10-16" } });

        expect(screen.getByPlaceholderText("Transaction Name")).toHaveValue("Groceries");
        expect(screen.getByPlaceholderText("Amount")).toHaveValue("50");
        expect(screen.getByPlaceholderText("Variant")).toHaveValue("Debit");
        expect(screen.getByPlaceholderText("Category")).toHaveValue("Food");
        expect(screen.getByPlaceholderText("Date")).toHaveValue("2024-10-16");
    });

    });
