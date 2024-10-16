import { useContext, useState } from "react";
import styles from "./form.module.css";
import { API_URL } from "../API";
import { UserContext } from "../Context";

const BudgetSavingForm = ({ type }: { type: string }) => {
    const [title, setTitle]  = useState('')
    const [target, setTarget]  = useState<string|number>('')

    const userContext = useContext(UserContext);
    if (!userContext) {
        return <>Context not present</>;
    }

    const { user } = userContext;
    if (!user) {
        return <>NO user</>;
    }


    const handleCreate = async () => {
        const tag = type === "savings" ? "savings" : "budget";
        try {
            const response = await fetch(`${API_URL}/${tag}/${user.name}`,{
                method:'POST',
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ title, target }),
            });
            if(response.ok){
                alert(`${tag.toUpperCase()} created`);
                setTitle('');
                setTarget('')
            }
            else{
                const result = await response.json();
                alert(`Something went wrong ${result}`)
            }

        } catch (e) {
            alert("Error while creating budget");
        }
    };
    return (
        <div className={styles.formContainer}>
            <input type="text" placeholder="Category" value={title} onChange={(e)=>setTitle(e.target.value)} />
            <input type="number" placeholder="Amount" value={target} onChange={(e)=>setTarget(e.target.value)} />
            <button type="submit" className={styles.button} onClick={()=>handleCreate()}>Create</button>
        </div>
    );
};

export default BudgetSavingForm;
