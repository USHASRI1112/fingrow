import { FiArrowDownLeft, FiArrowUpRight, FiBarChart2, FiTarget, FiZap } from "react-icons/fi";
import { Activity, money, Overview, shortDate } from "./overview";
import styles from "./Dashboard.module.css";

export function Metrics({ overview }: { overview: Overview }) {
    const metrics = [
        { label: "Available balance", value: overview.balance, icon: FiTarget },
        { label: "Total spending", value: overview.spent, icon: FiBarChart2 },
        { label: "Savings contributions", value: overview.saved, icon: FiArrowDownLeft },
    ];
    return <div className={styles.metrics}>
        {metrics.map(({ label, value, icon: Icon }) => <div className={styles.metric} key={label}>
            <span className={styles.metricIcon}><Icon aria-hidden /></span>
            <span>{label}</span>
            <strong>{money(value)}</strong>
        </div>)}
    </div>;
}

export function Trends({ overview }: { overview: Overview }) {
    const max = Math.max(1, ...overview.trend.flatMap(period => [period.spent, period.saved]));
    return <div className={styles.analysisGrid}>
        <section className={styles.panel}>
            <div className={styles.panelHeading}><h2>Cash activity</h2><span>5-day intervals</span></div>
            <div className={styles.legend}><span>Spending</span><span>Savings</span></div>
            <div className={styles.chart}>
                {overview.trend.map((period, index) => {
                    const label = `From ${shortDate(period.date)}: ${money(period.spent)} spent, ${money(period.saved)} saved`;
                    return <div key={period.date} className={styles.chartColumn} title={label} aria-label={label} role="img">
                        <div className={styles.bars}>
                            <i style={{ height: `${100 * period.spent / max}%` }} />
                            <i style={{ height: `${100 * period.saved / max}%` }} />
                        </div>
                        <span aria-hidden>{overview.trend.length <= 6 || index % 4 === 0 || index === overview.trend.length - 1 ? shortDate(period.date) : ""}</span>
                    </div>;
                })}
            </div>
        </section>
        <section className={styles.panel}>
            <div className={styles.panelHeading}><h2>Where you spent</h2></div>
            {overview.topCategories.length ? <div className={styles.categoryList}>
                {overview.topCategories.map(category => <div key={category.title}>
                    <div className={styles.row}><span>{category.title}</span><strong>{money(category.amount)}</strong></div>
                    <progress max={Math.max(1, overview.spent)} value={Math.max(0, category.amount)} aria-label={`${category.title} share of spending`} />
                </div>)}
            </div> : <p className={styles.empty}>No spending in this period.</p>}
        </section>
    </div>;
}

export function ActivityList({ activity }: { activity: Activity[] }) {
    if (!activity.length) return <p className={styles.empty}>No matching transactions.</p>;
    return <ul className={styles.activity}>
        {activity.map(item => {
            const saving = item.on === "saving";
            const Icon = saving ? FiArrowDownLeft : FiArrowUpRight;
            return <li key={item._id}>
                <span className={styles.metricIcon}><Icon aria-hidden /></span>
                <div><strong>{item.transactionName}</strong><small>{item.title} · {shortDate(item.date)}</small></div>
                <span className={styles.activityAmount}>{money(item.amount)}<small>{saving ? "Savings transfer" : "Expense"}</small></span>
            </li>;
        })}
    </ul>;
}

const percentFormat = new Intl.NumberFormat("en-IN", { style: "percent", maximumFractionDigits: 2 });

export function ProgressList({ items, savings }: {
    items: { title: string; target: number; amount: number }[];
    savings: boolean;
}) {
    if (!items.length) return <p className={styles.empty}>{savings ? "Create a goal to start tracking your savings." : "Create a budget to track spending by category."}</p>;
    return <div className={styles.progressGrid}>{items.map(item => {
        const target = item.target > 0 ? item.target : 1;
        const progress = item.target > 0 ? Math.max(0, item.amount) / target : 0;
        const label = progress > 0.9999 && progress < 1 ? ">99.99%" :
            progress > 0 && progress < 0.0001 ? "<0.01%" : percentFormat.format(progress);
        const remaining = Math.max(0, Math.round((item.target - item.amount) * 100) / 100);
        return <article className={styles.panel} key={item.title}>
            <div className={styles.panelHeading}><h2>{item.title}</h2><span>{label}</span></div>
            <progress max={target} value={Math.min(target, progress * target)} aria-label={`${item.title} progress`} />
            <p>{money(item.amount)} {savings ? "saved" : "spent"} of {money(item.target)}</p>
            {savings && <p>{remaining > 0 ? `${money(remaining)} to go` : "Goal reached"}</p>}
        </article>;
    })}</div>;
}

export function Findings({ overview, onIdeas }: { overview: Overview; onIdeas: () => void }) {
    return <section className={styles.findings}>
        <span className={styles.metricIcon}><FiZap aria-hidden /></span>
        <div>
            <h2>Spending insights</h2>
            {overview.findings.length > 0 ? <ul>{overview.findings.map(finding => <li key={finding}>{finding}</li>)}</ul>
                : <p>Your spending and savings activity is included in the trend above.</p>}
        </div>
        <button className={styles.secondary} onClick={onIdeas}>Explore insights</button>
    </section>;
}
