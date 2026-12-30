    async function checkuser(){
        // let username = document.getElementById("username").value;
        // let Password = document.getElementById("Password").value;
        const Data = {
            userName: document.getElementById("username").value,
            Password: document.getElementById("Password").value

        }
        try {


        const response = await fetch("http://localhost:8080/api/Expensetracker/varifyUser",{
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(Data)
            }
        );

           const result = await response.json();


            console.log(response.status);
            console.log(result);
            console.log(Data);
            if (result.length === 1 && result[0].userName === Data.userName && result[0].Password === Data.Password){
               sessionStorage.setItem("userdata",JSON.stringify(result))
               window.location.href = "ExpenseSummary.html";
            }else{
                let msg = document.getElementById("error-msg");
                msg.textContent = "Your Name or Password might be wrong";
                msg.style.color = "red";
            }

        }catch (error) {
            console.log("not found", error)
        }
    }
    document.getElementById("login-btn").addEventListener('click',checkuser);