

        let password = document.getElementById("CreateAPassword");

            password.addEventListener("input" ,()=>{
                const result = checkPassword(password.value);
                let status = document.getElementById("passwordStatus");
                if (result === "Weak") {

                    status.textContent = `${result}: Password should contain 9 letter one uppercase and digits`;
                    status.style.color = "red";

                }
                if (result === "Medium"){

                    status.textContent = `${result}: Password should contain 9 letter one uppercase and digits`;
                    status.style.color = "orange";
                }else {

                    status.textContent = result;
                    status.style.color = "green";

                }


            });



        function checkPassword(password) {

            let score = 0;

            if (password.length >= 8){
                score++;
            }
            if (password.length >= 14){
                score++;
            }

            if (/[0-9]/.test(password)){
                score++;
            }
            if (/[^A-Za-z0-9]/.test(password)){
                score++;
            }
            if (/[!@#$^&*]/.test(password)){
                score++;
            }

            if (score <= 2) {
                return "Weak";
            }
            if (score <= 4) {
                return "Medium";
            }
                return "Strong";


        }

        async function creatAccount(){
            let name =  document.getElementById("UserName").value;
            let email =  document.getElementById("email").value;
            let password = document.getElementById("CreateAPassword").value;
            let conform= document.getElementById("ConformPassword").value;
            let address = document.getElementById("Address").value;
            let dateofbirth = document.getElementById("dateOfBirth").value;
            document.getElementById("birth").textContent = "";
            document.getElementById("passwordStatus").textContent = "";
            document.getElementById("emailResponse").textContent ="";
            document.getElementById("conform").textContent ="";
                let IsEmailCorrect = false;
            let pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


            if (pattern.test(email)){
                    IsEmailCorrect = true;
                }



            if (IsEmailCorrect === false){
                document.getElementById("emailResponse").textContent = "email is not valid";
                document.getElementById("emailResponse").style.color ="red";
            }

            try {
               const Data = {
                   userName: name,
                   Password: password,
                   Email: email,
                   DateOfBirth:dateofbirth,
                   Address:address
               };
                let today = new Date();
                today = today.toISOString().split("T")[0];
                    if (dateofbirth ===""){
                        document.getElementById("birth").textContent = "Your Date of birth";
                        document.getElementById("birth").style.color = "red";
                        return
                    }else if (dateofbirth > today){
                        document.getElementById("birth").textContent = "you can not born in future";
                        document.getElementById("birth").style.color = "red"
                        return
                    }
                    if (password === ""){
                        document.getElementById("passwordStatus").textContent = "Password";
                        document.getElementById("passwordStatus").style.color = "red";
                        return;
                    }
                    if (password !== conform){
                       let sameOrnot = document.getElementById("conform");
                       sameOrnot.textContent = "conform password is not same as Password";
                       sameOrnot.style.color = "red";
                       return;
                    }
                    if (name.length <1){
                        document.getElementById("name").textContent = "your name";
                        document.getElementById("name").style.color = "red";
                        return;
                    }

                        let responseFromBE = "ssdw";
                        console.log("Before ",responseFromBE);
                    if (IsEmailCorrect === true){
                        let response =  await fetch(`http://localhost:8080/api/Expensetracker/saveData/${Data.Email}`,{
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json"
                            },

                            body: Data.Password
                        })
                        console.log(JSON.stringify(Data.Password));
                        console.log(Data.Password);
                        responseFromBE = await response.text();
                    }
                        console.log("After ", responseFromBE);
                    if (responseFromBE === "Make a unique email and Password"){
                        document.getElementById("emailResponse").textContent = "email and password should be unique";
                        document.getElementById("emailResponse").style.color = "red";
                    }else if (responseFromBE === "This email is already existed"){
                        console.log("entir into email")
                         document.getElementById("emailResponse").textContent = "email is not valid";
                        // emailresponse.textContent = "email is not valid";
                        document.getElementById("emailResponse").style.color = "red";

                    } else if (responseFromBE === "This Password is already existed"){

                        document.getElementById("passwordStatus").textContent = "This password is already exist";
                        document.getElementById("passwordStatus").style.color = "red";

                    }else if (IsEmailCorrect === true && responseFromBE === "Both are varified" ){
                        console.log("every thing is perfect");
                        let response =  await fetch("http://localhost:8080/api/Expensetracker/savenewUser",
                            {
                                    method: "POST",
                                    headers: {
                                        "Content-Type": "application/json"
                                    },
                                    body: JSON.stringify(Data)
                                });
                        window.location.href = "index.html";
                    }

                    }catch (error){
                        console.log(error);
                    }


         }

        document.getElementById("submit").addEventListener("click",()=>{
            creatAccount();
        });