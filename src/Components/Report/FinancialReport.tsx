import { useContext, useState } from "react";
import Dropdown from "../Dropdown/Dropdown";
import TagIcon from "../TagIcon/TagIcon";
import styles from "./FinancialReport.module.css";
import { UserContext } from "../../Context";
import { API_URL } from "../../API";
import { localDate, money } from "../../Views/Dashboard/overview";
import Tile from "../FiveTransactions/Tile";
const dateLabel = new Intl.DateTimeFormat("en-GB", {
    day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});

const FinancialReport = ({ onSessionExpired }: { onSessionExpired?: () => void }) => {
    const userContext = useContext(UserContext);
    const [reportType, setReportType] = useState<string>("");
    const [startDate, setStartDate] = useState(() => `${localDate().slice(0, 7)}-01`);
    const [endDate, setEndDate] = useState(localDate);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [reportData, setReportData] = useState<any>({});

    if (!userContext || !userContext.user) {
        return <div>No User Context</div>;
    }

    const { user } = userContext;
    
    function clearReport() {
        setReportData({});
        setError("");
    }

    const handleGenerate = async () => {
        clearReport();
        if (!reportType) {
            alert("Please fill in all fields.");
            return;
        }

        if (reportType === "Income/Expenses" && (!startDate || !endDate || startDate > endDate)) {
            setError("Choose a start date on or before the end date.");
            return;
        }

        setLoading(true);
        let tag;
        if (reportType === "Income/Expenses") {
            tag = "income-expenses";
        } else if (reportType === "Budget Summary") {
            tag = "budget-summary";
        } else {
            tag = "savings-progress";
        }

        try {
            let response;
            if (tag === "income-expenses") {
                response = await fetch(`${API_URL}/${tag}/${encodeURIComponent(user.name)}`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        ...(user.token ? { Authorization: `Bearer ${user.token}` } : {}),
                    },
                    body: JSON.stringify({ startDate, endDate }),
                });
            } else {
                response = await fetch(`${API_URL}/${tag}/${encodeURIComponent(user.name)}`, user.token ? {
                    headers: { Authorization: `Bearer ${user.token}` },
                } : undefined);
            }
            if (response.status === 401 && onSessionExpired) {
                onSessionExpired();
                return;
            }
            if (response.ok) {
                const result = await response.json();
                if(typeof(result)==="string"){
                    setReportData(result);
                    return
                }
                if (reportType === "Budget Summary") {
                    result.unshift({
                        category: "Category",
                        target: 0,
                        spent: "Spent",
                        usagePercentage: "UsagePercentage",
                    });
                }
                if (reportType === "Savings Progress") {
                    result.unshift({
                        savingGoal: "Saving Goal",
                        target: 0,
                        current: "Current",
                        progressPercentage: "Progress Percentage",
                    });
                }
                setReportData(result);
                alerts(result);
            }
            else{
                if (response.status === 400) {
                    setError("Choose a valid start and end date.");
                } else {
                    alert("Something went wrong");
                }
            }
        } catch (e:any) {
            alert("Error fetching report");
        } finally {
            setLoading(false);
        }
    };

    const alerts =(reportData:any) => {
        let s = "";
        console.log(reportData)
        if (reportType === "Budget Summary") {
            console.log("Budget alerts")
            console.log(reportData)
            reportData.forEach((report: any, index:any) => {
                console.log(reportData)
                if (parseFloat(report.usagePercentage.replace('%', '')) > 90) {
                    s += report.category + " ";
                }
                return;
            });
            console.log(s);
            if(s){
                console.log("alert calling")
                alert(`The categories: ${s} have exceeded 90% of target amount`)
            }
        }
        if (reportType === "Savings Progress") {
            reportData.forEach((report: any) => {
                if (parseFloat(report.progressPercentage.replace('%', '')) > 90) {
                    s += report.savingGoal + " ";
                }
            });
            if(s){
                alert(`The savings: ${s} have exceeded 90% of target amount Congratulations`)
            }
        }
    }
    return (
        <div>
            <TagIcon type="report" />
            <div className={styles.Container}>
                <div className={styles.reportContainer}>
                    <Dropdown
                        label="Report Type"
                        value={reportType}
                        placeholder="Select a report"
                        options={[
                            { value: "Income/Expenses", label: "Income & Expenses" },
                            { value: "Budget Summary", label: "Budget Summary" },
                            { value: "Savings Progress", label: "Savings Progress" },
                        ]}
                        disabled={loading}
                        onChange={type => { setReportType(type); clearReport(); }}
                    />
                    {reportType === "Income/Expenses" && (
                        <div className={styles.dates}>
                            <label>Start date
                            <input
                                type="date"
                                data-testid="startDate"
                                value={startDate}
                                max={endDate || undefined}
                                disabled={loading}
                                onChange={event => { setStartDate(event.target.value); clearReport(); }}
                            />
                            </label>
                            <label>End date
                            <input
                                type="date"
                                data-testid="endDate"
                                value={endDate}
                                min={startDate || undefined}
                                disabled={loading}
                                onChange={event => { setEndDate(event.target.value); clearReport(); }}
                            />
                            </label>
                        </div>
                    )}
                </div>
                <button className={styles.button} disabled={loading} onClick={handleGenerate}>
                    {loading ? "Generating…" : "Generate Report"}
                </button>
                {error && <p role="alert">{error}</p>}
            </div>

            {typeof(reportData)==="string" ? (<div>No corresponding report found</div>) : (<div>
            {reportType === "Income/Expenses" && reportData  && reportData.income && (
                <div className={styles.ieContainer}>
                    <h3>Income & expenses summary</h3>
                    <p>{dateLabel.format(new Date(startDate))} to {dateLabel.format(new Date(endDate))} (inclusive)</p>
                    <p>Total income: {money(reportData.totalIncome)}</p>
                    <p>Total expenses: {money(reportData.totalExpenses)}</p>
                    <p>Savings contributions: {money(reportData.totalSavings ?? 0)}</p>
                    <h4>Income transactions</h4>
                    {reportData.income.length === 0 && <p>No income recorded for these dates.</p>}
                    {reportData.income.map((transaction:any,index:number)=>(
                        <Tile key={index} transaction={transaction}/>
                    ))}
                    <h4>Expense transactions</h4>
                    {reportData.expenses.length === 0 && <p>No expenses recorded for these dates.</p>}
                    {reportData.expenses.map((transaction:any,index:number)=>(
                        <Tile key={index} transaction={transaction}/>
                    ))}
                    {reportData.savings?.length > 0 && <>
                        <h4>Savings transfers</h4>
                        {reportData.savings.map((transaction: any, index: number) => <Tile key={index} transaction={transaction} />)}
                    </>}
                </div>
            )}

            {Array.isArray(reportData) &&  reportType === "Budget Summary" &&
                reportData &&
                reportData.map((report: any,index:any) => (
                    <div key={index}className={styles.budgetContainer}>
                        <div className={styles.name}>{report.category}</div>
                        <div className={styles.spent}>{report.spent}</div>
                        <div className={styles.percentage}>
                            {report.usagePercentage}
                        </div>
                    </div>
                ))}

            {Array.isArray(reportData) &&  reportType === "Savings Progress" &&
                reportData &&
                reportData.map((report: any,index:any) => (
                    <div key={index} className={styles.budgetContainer}>
                        <div className={styles.name}>{report.savingGoal}</div>
                        <div className={styles.spent}>{report.current}</div>
                        <div className={styles.percentage}>
                            {report.progressPercentage}
                        </div>
                    </div>
                ))}
                </div>)}
        </div>
    );
};

export default FinancialReport;
