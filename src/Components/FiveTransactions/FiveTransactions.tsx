import { useContext, useEffect, useState } from "react";
import TagIcon from "../TagIcon/TagIcon";
import styles from "./Transaction.module.css";
import { UserContext } from "../../Context";
import { API_URL } from "../../API";
import { FiArrowDownLeft } from "react-icons/fi";
import { FiArrowUpRight } from "react-icons/fi";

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
                    <div className={styles.transaction}>
                        <div className={styles.icon}>
                            {transaction.type === "credit" ? (
                                <FiArrowDownLeft size={30} color="blue" />
                            ) : (
                                <FiArrowUpRight size={30} color="blue" />
                            )}
                        </div>
                        <div className={styles.details}>
                            <div className={styles.leftSection}>
                                <p>
                                    {transaction.transactionName} -
                                    {transaction.title}
                                </p>
                                <p className={styles.date}>{formatDate(transaction.date)}</p>
                            </div>
                            <div className={`${styles.rightSection} ${transaction.type==="credit" ? styles.green : styles.red}`}>
                                {transaction.type === "credit" ? "+" : "-"}Rs.
                                {transaction.amount}
                            </div>
                        </div>
                    </div>
                ))
            ) : (
                <div>No recent Transactions Found</div>
            )}
        </div>
    );
};

export default FiveTransactions;
