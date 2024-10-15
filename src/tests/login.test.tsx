import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, BrowserRouter as Router } from "react-router-dom";
import Login from "../Views/Login/Login";
import { UserContext } from "../Context";


const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
    ...jest.requireActual("react-router-dom"),
    useNavigate: () => mockNavigate,
}));

global.fetch = jest.fn();


describe("Check login interface", () => {
    const mockSetUser = jest.fn();
    const renderComponent = () => {
        render(
            <UserContext.Provider
                value={{
                    user: null,
                    setUser: mockSetUser,
                    transactions: [],
                    setTransactions: jest.fn(),
                }}
            >
                <MemoryRouter>
                    <Login />
                </MemoryRouter>
            </UserContext.Provider>
        );
    };

    beforeEach(() => {
        jest.resetAllMocks();
        renderComponent();
    });


    it("Should render Login component correctly", () => {

        expect(
            screen.getByText("Welcome to FinGrow Finance Application")
        ).toBeInTheDocument();
        expect(screen.getByText("Login")).toBeInTheDocument();
        expect(screen.getByLabelText("User Name:")).toBeInTheDocument();
        expect(screen.getByLabelText("Password:")).toBeInTheDocument();
    });

    it("Should check for clicking the input fields", () => {
        fireEvent.change(screen.getByLabelText("User Name:"), {
            target: { value: "Usha" },
        });
        fireEvent.change(screen.getByLabelText("Password:"), {
            target: { value: "1234" },
        });

        expect(screen.getByLabelText("User Name:")).toHaveValue("Usha");
        expect(screen.getByLabelText("Password:")).toHaveValue("1234");
    });

    it("Should navigate to dashboard after succesfull login",async()=>{
        (fetch as jest.Mock).mockResolvedValueOnce({
            ok: true,
            json: async () => ({ username: "Varun" }),
        });

        fireEvent.change(screen.getByLabelText("User Name:"), {
            target: { value: "Varun" },
        });
        fireEvent.change(screen.getByLabelText("Password:"), {
            target: { value: "1234" },
        });

        fireEvent.click(screen.getByRole("button", { name: /Submit/i }));
        await waitFor(() => {
            expect(mockSetUser).toHaveBeenCalledWith({ username: "Varun" });
            expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
        });
    })
});


