export type Period = 30 | 90;
export type Budget = { title: string; target: number; spent: number };
export type Goal = { title: string; target: number; current: number };
export type Activity = {
    _id: string;
    transactionName: string;
    title: string;
    date: string;
    amount: number;
    on: string;
};

export type IncomeEntry = {
    _id: string;
    name: string;
    date: string;
    amount: number;
    revision: number;
};

export type Overview = {
    balance: number;
    incomeEntries?: IncomeEntry[];
    spent: number;
    saved: number;
    budgets: Budget[];
    goals: Goal[];
    recent: Activity[];
    topCategories: { title: string; amount: number }[];
    trend: { date: string; spent: number; saved: number }[];
    findings: string[];
    aiEnabled: boolean;
};

export const money = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
}).format;

export function shortDate(date: string) {
    return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(date));
}

export function localDate() {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}
