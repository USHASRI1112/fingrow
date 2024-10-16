import { useContext, useEffect } from "react";
import Expenses from "../../Components/Expenses/Expenses";
import TopSection from "../../Components/TopSection/TopSection";
import styles from "./Dashboard.module.css";
import { UserContext } from "../../Context";
import { API_URL } from "../../API";

const Dashboard = () => {
    // const userContext = useContext(UserContext);
    // if (!userContext) {
    //     return;
    // }
    // const { transactions, setTransactions } = userContext;

    // useEffect(() => {
    //     const fetchTransactions = async () => {
    //         if (!userContext?.user?.name) {
    //             setTransactions([]);
    //             return;
    //         }
    //         try {
    //             const response = await fetch(
    //                 `${API_URL}/getTransactions/${userContext.user.name}`
    //             );
    //             if (response.ok) {
    //                 const data = await response.json();
    //                 if (data.length === 0) {
    //                     setTransactions([]);
    //                 } else {
    //                     setTransactions(data);
    //                 }
    //             } else {
    //                 console.log("Error");
    //             }
    //         } catch (e) {
    //             console.log(e);
    //         }
    //     };
    //     fetchTransactions();
    // }, [transactions,setTransactions]);

    return (
        <div>
            <div className={styles.header}>
                <h4>
                    Fin<span className={styles.spanContent}>Grow</span>
                </h4>
            </div>
            <TopSection />
            <Expenses />
        </div>
    );
};

export default Dashboard;
