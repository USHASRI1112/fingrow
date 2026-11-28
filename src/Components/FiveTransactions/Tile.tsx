import styles from "./Transaction.module.css";
import { FiArrowDownLeft, FiArrowUpRight } from "react-icons/fi";
const transactionDate = new Intl.DateTimeFormat("en-GB", {
    day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});

const Tile = ({ transaction }: { transaction: any }) => {
    const date = new Date(transaction.date);
    return (
        <div className={styles.transaction} data-testid="tile">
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
                        {transaction.transactionName} -{transaction.title}
                    </p>
                    <p className={styles.date}>
                        {Number.isFinite(date.getTime()) ? transactionDate.format(date) : "Date unavailable"}
                    </p>
                </div>
                <div
                    className={`${styles.rightSection} ${
                        transaction.type === "credit"
                            ? styles.green
                            : styles.red
                    }`}
                >
                    {transaction.type === "credit" ? "+" : "-"}Rs.
                    {transaction.amount}
                </div>
            </div>
        </div>
    );
};

export default Tile;
