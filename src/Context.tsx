import React, { createContext, useCallback, useState, ReactNode } from 'react';

interface User {
    name: string;
    password?: string;
    token?: string;
    totalIncome:number;
    balance:number
}
interface Transaction {
    transactionName:string
    title:string
    amount: number;
    type: string;
    on: string;
    date: Date;
    userId: string;
}

interface UserContextType {
    user: User | null;
    setUser: (user: User) => void;
    signOut?: () => void;
    transactions: Transaction[];
    setTransactions : (transaction:Transaction[]) => void
}

export const UserContext = createContext<UserContextType | undefined>(undefined);

const sessionKey = "fingrow.session";

function restoreUser(): User | null {
    try {
        const session = JSON.parse(sessionStorage.getItem(sessionKey) ?? "null");
        return typeof session?.name === "string" && typeof session.token === "string" ? session : null;
    } catch {
        return null;
    }
}

function saveUser(user: User | null) {
    try {
        if (user?.token) {
            const { name, token, totalIncome, balance } = user;
            sessionStorage.setItem(sessionKey, JSON.stringify({ name, token, totalIncome, balance }));
        } else {
            sessionStorage.removeItem(sessionKey);
        }
    } catch {
        // The current page can still use its in-memory session.
    }
}

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, updateUser] = useState<User | null>(restoreUser);
    const [transactions, setTransactions] = useState<Transaction[]>([]);

    const setUser = useCallback((nextUser: User) => {
        saveUser(nextUser);
        updateUser(nextUser);
    }, []);

    const signOut = useCallback(() => {
        saveUser(null);
        updateUser(null);
        setTransactions([]);
    }, []);

    return (
        <UserContext.Provider value={{ user, setUser, signOut, transactions, setTransactions}}>
            {children}
        </UserContext.Provider>
    );
};