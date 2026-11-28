import { KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { FiCheck, FiChevronDown } from "react-icons/fi";
import styles from "./Dropdown.module.css";

type DropdownOption<T> = { value: T; label: string };

type DropdownProps<T> = {
    label: string;
    options: readonly DropdownOption<T>[];
    value: T | null;
    onChange: (value: T) => void;
    placeholder?: string;
    hideLabel?: boolean;
    disabled?: boolean;
    required?: boolean;
    invalid?: boolean;
};

export default function Dropdown<T extends string | number>({
    label, options, value, onChange, placeholder = "Choose an option",
    hideLabel = false, disabled = false, required = false, invalid = false,
}: DropdownProps<T>) {
    const id = useId();
    const listId = `${id}-options`;
    const root = useRef<HTMLDivElement>(null);
    const trigger = useRef<HTMLButtonElement>(null);
    const [open, setOpen] = useState(false);
    const [opensUp, setOpensUp] = useState(false);
    const [active, setActive] = useState(0);
    const selected = options.findIndex(option => option.value === value);
    const unavailable = disabled || options.length === 0;
    const expanded = open && !unavailable;
    const last = options.length - 1;

    useEffect(() => {
        if (!expanded) return;
        function closeOutside(event: PointerEvent) {
            if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
        }
        document.addEventListener("pointerdown", closeOutside);
        return () => document.removeEventListener("pointerdown", closeOutside);
    }, [expanded]);

    useEffect(() => {
        if (expanded) document.getElementById(`${listId}-${active}`)?.scrollIntoView?.({ block: "nearest" });
    }, [active, expanded, listId]);

    useEffect(() => {
        if (unavailable) setOpen(false);
    }, [unavailable]);

    function show(index: number) {
        const bounds = trigger.current?.getBoundingClientRect();
        const menuHeight = Math.min(options.length * 38 + 12, 240);
        setOpensUp(Boolean(bounds && window.innerHeight - bounds.bottom < menuHeight && bounds.top > window.innerHeight - bounds.bottom));
        setActive(index);
        setOpen(true);
    }

    function choose(index: number) {
        const option = options[index];
        if (!option) return;
        onChange(option.value);
        setOpen(false);
        trigger.current?.focus();
    }

    function handleKey(event: KeyboardEvent<HTMLButtonElement>) {
        switch (event.key) {
            case "ArrowDown":
            case "ArrowUp": {
                event.preventDefault();
                const down = event.key === "ArrowDown";
                if (expanded) setActive(index => Math.max(0, Math.min(last, index + (down ? 1 : -1))));
                else show(selected >= 0 ? selected : down ? 0 : last);
                break;
            }
            case "Home":
            case "End":
                event.preventDefault();
                if (expanded) setActive(event.key === "Home" ? 0 : last);
                else show(event.key === "Home" ? 0 : last);
                break;
            case "Enter":
            case " ":
                event.preventDefault();
                if (expanded) choose(active);
                else show(Math.max(0, selected));
                break;
            case "Escape":
                if (expanded) {
                    event.preventDefault();
                    event.stopPropagation();
                    setOpen(false);
                }
                break;
        }
    }

    return (
        <div className={styles.dropdown} ref={root}>
            {!hideLabel && <label className={styles.label} htmlFor={id}>{label}</label>}
            <button
                type="button"
                id={id}
                ref={trigger}
                role="combobox"
                className={styles.trigger}
                aria-label={hideLabel ? label : undefined}
                aria-expanded={expanded}
                aria-controls={expanded ? listId : undefined}
                aria-haspopup="listbox"
                aria-activedescendant={expanded && options[active] ? `${listId}-${active}` : undefined}
                aria-required={required || undefined}
                aria-invalid={invalid || undefined}
                disabled={unavailable}
                onBlur={() => setOpen(false)}
                onClick={() => expanded ? setOpen(false) : show(Math.max(0, selected))}
                onKeyDown={handleKey}
            >
                <span className={selected < 0 ? styles.placeholder : undefined}>{options[selected]?.label ?? placeholder}</span>
                <FiChevronDown aria-hidden />
            </button>
            {expanded && (
                <ul id={listId} role="listbox" aria-label={label} className={`${styles.menu} ${opensUp ? styles.above : ""}`}>
                    {options.map((option, index) => (
                        <li
                            key={option.value}
                            id={`${listId}-${index}`}
                            role="option"
                            aria-selected={selected === index}
                            className={active === index ? styles.active : undefined}
                            onMouseMove={() => setActive(index)}
                            onMouseDown={event => event.preventDefault()}
                            onClick={() => choose(index)}
                        >
                            <span>{option.label}</span>
                            {selected === index && <FiCheck aria-hidden />}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
