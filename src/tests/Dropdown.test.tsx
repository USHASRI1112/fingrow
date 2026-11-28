import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import Dropdown from "../Components/Dropdown/Dropdown";

function Picker() {
    const [period, setPeriod] = useState(30);
    return (
        <>
            <Dropdown label="Analysis period" value={period} onChange={setPeriod} options={[
                { value: 30, label: "Last 30 days" },
                { value: 90, label: "Last 90 days" },
            ]} />
            <button type="button">Outside</button>
        </>
    );
}

it("uses arrow keys and Enter to commit a choice and retains focus", () => {
    render(<Picker />);
    const picker = screen.getByRole("combobox", { name: "Analysis period" });
    picker.focus();
    fireEvent.keyDown(picker, { key: "ArrowDown" });
    fireEvent.keyDown(picker, { key: "ArrowDown" });
    const option = screen.getByRole("option", { name: "Last 90 days" });
    expect(picker).toHaveAttribute("aria-activedescendant", option.id);
    fireEvent.keyDown(picker, { key: "Enter" });
    expect(picker).toHaveTextContent("Last 90 days");
    expect(picker).toHaveAttribute("aria-expanded", "false");
    expect(picker).toHaveFocus();
});

it("closes on Escape or an outside pointer press without changing the choice", () => {
    render(<Picker />);
    const picker = screen.getByRole("combobox", { name: "Analysis period" });
    fireEvent.click(picker);
    fireEvent.keyDown(picker, { key: "End" });
    fireEvent.keyDown(picker, { key: "Escape" });
    expect(picker).toHaveTextContent("Last 30 days");
    fireEvent.click(picker);
    fireEvent.pointerDown(screen.getByRole("button", { name: "Outside" }));
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
});
