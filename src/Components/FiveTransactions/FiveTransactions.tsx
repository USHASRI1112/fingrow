import { useContext, useEffect, useState } from "react";
import TagIcon from "../TagIcon/TagIcon";
import styles from "./Transaction.module.css";
import { UserContext } from "../../Context";
import { API_URL } from "../../API";
import { FiArrowDownLeft } from "react-icons/fi";
import { FiArrowUpRight } from "react-icons/fi";
import Tile from "./Tile";

const FiveTransactions = () => {
    const userContext = useContext(UserContext);
    const [transactions, setTransactions] = useState<[] | string>("");

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const day = date.getUTCDate();
        const month = date.toLocaleString("default", { month: "short" });
        const year = date.getUTCFullYear();

        return `${day} ${month} ${year}`;
    };

    useEffect(() => {
        const fetchTransactions = async () => {
            try {
                const response = await fetch(
                    `${API_URL}/getTransactions/${userContext?.user?.name}`
                );
                if (response.ok) {
                    const data = await response.json();
                    if (data.length === 0) {
                        setTransactions("No recent Transactions Found");
                    } else {
                        setTransactions(data);
                    }
                }
                else{
                    alert("Error fetching Transacations")
                }
            } catch (e) {
                alert(`Error fetching Transactions: ${e}`)
            }
        };
        fetchTransactions();
    }, [userContext?.user?.name]);

    return (
        <div className={styles.transactionsContainer}>
          <TagIcon type="recent"/>
            {Array.isArray(transactions) ? (
                transactions.map((transaction: any) => (
                    <Tile transaction={transaction}/>
                ))
            ) : (
                <div>No recent Transactions Found</div>
            )}
        </div>
    );
};

export default FiveTransactions;
