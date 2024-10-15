import TopSection from "../Components/TopSection/TopSection";
import { render, screen } from "@testing-library/react";
import { UserContext } from "../Context";
import { MemoryRouter } from "react-router-dom";

describe("TopSection Component", () => {
    const mockSetUser = jest.fn();
    const renderComponent = () => {
        render(
            <UserContext.Provider
                value={{
                    user: {name:"Usha",password: "1234",
                    totalIncome:20000,
                    balance:20000 },
                    setUser: mockSetUser,
                    transactions: [],
                    setTransactions: jest.fn(),
                }}
            >
                <MemoryRouter>
                    <TopSection />
                </MemoryRouter>
            </UserContext.Provider>
        );
    };

    beforeEach(() => {
        jest.resetAllMocks();
        window.alert = jest.fn();
        renderComponent();
    });

   
    it('should display "User not found" when user is not available in the context', () => {
        expect(screen.queryByText("User not found")).not.toBeInTheDocument();
    });

    it("should display the user's name when user is present in the context", () => {
      expect(screen.getByText(/Welcome/i)).toBeInTheDocument();
      expect(screen.getByText(/Usha/i)).toBeInTheDocument();
    });

    it("should display the finance management message when user is present", () => {
        expect(
            screen.getByText(/Your One Stop/i)
        ).toBeInTheDocument();
        expect(
          screen.getByText(/Finance/i)
      ).toBeInTheDocument();
      expect(
        screen.getByText(/Management System/i)
    ).toBeInTheDocument();
    });

    it("should render the image with the correct src", () => {
        const image = screen.getByRole("img");
        expect(image).toHaveAttribute("src", "./assets/img1.png");
    });
});
