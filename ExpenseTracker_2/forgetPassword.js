
    let password = document.getElementById("Password");
            // document.getElementById("OTP_popup").showModal();
    password.addEventListener("input" ,()=>{
        const result = checkPassword(password.value);
        let status = document.getElementById("Passwordmsg");
        if (result === "Weak") {

            status.textContent = `${result} At least 9 characters, with 1 uppercase letter and 1 number.`;
            status.style.color = "red";

        }
        if (result === "Medium"){

            status.textContent = `${result} At least 9 characters, with 1 uppercase letter and 1 number.`;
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


    async function changePassword(){
            let email =  document.getElementById("email").value;
            let password = document.getElementById("Password").value;
            let conform = document.getElementById("conformed").value;
            document.getElementById("msg").textContent = "";
            document.getElementById("EmailMsg").textContent = "";
            const Data = {

                Email:email
            };

            let IsEmailCorrect = false;
            let pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


            if (!pattern.test(email)){
                IsEmailCorrect = true;
            }
                if (IsEmailCorrect === true){
                    document.getElementById("EmailMsg").textContent = "Email is not valid";
                    document.getElementById("EmailMsg").style.color = "red";
                    return;
                }

            if (password !== conform){
                document.getElementById("msg").textContent = "conformed Password is Not matched";
                document.getElementById("msg").style.color = "red";
                return;
            }

           let response = await fetch("http://localhost:8080/api/Expensetracker/Useraccount/PasswordChanges",{
                method :"POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(Data)
            })
                let result  = await response.text();
                if (result === "Email is not valid"){
                    document.getElementById("EmailMsg").textContent = "This Email is not valid";
                    document.getElementById("EmailMsg").style.color = "red";

                } else if (result === "Verify your email"){
                    document.getElementById("digit1").value = "";
                    document.getElementById("digit2").value = "";
                    document.getElementById("digit3").value = "";
                    document.getElementById("digit4").value = "";
                    document.getElementById("digit5").value = "";
                    document.getElementById("digit6").value = "";
                    alert("Verify your email. New OTP has been sent");
                    clearInterval(otpTimerId);
                    document.getElementById("OTP_popup").showModal();
                    document.getElementById("seconds").textContent = "300";
                    secondsForResendButton();

                }
        }

                let otpTimerId = null;


                function secondsForResendButton(){

                      let resendButton = document.getElementById("Resend-Btn");
                      let varifybtn = document.getElementById("Varify-Btn");
                    const el = document.getElementById("seconds");
                    clearInterval(otpTimerId);
                    otpTimerId = null;

                        el.textContent = "300";
                    varifybtn.disabled = false;
                    if (!el) return;

                    let seconds = parseInt(el.textContent.trim(), 10);
                    if (Number.isNaN(seconds)) return;



                    resendButton.disabled = true;

                    otpTimerId  = setInterval(() => {
                            seconds -= 1;

                            document.getElementById("seconds").textContent = `${seconds}s`;
                          if (seconds <= 0) {
                              el.textContent = "0s";
                              varifybtn.disabled = true;
                              clearInterval(otpTimerId);
                              otpTimerId = null;


                              if (resendButton) resendButton.disabled = false;
                              return;
                          }

                        el.textContent = `${seconds}s`;
                    }, 1000);
                }
            async function sendOTPAndChangePassword(){

                let email =  document.getElementById("email").value;
                let password = document.getElementById("Password").value;
                const OTP = [1, 2, 3, 4, 5, 6]
                    .map((n) => document.getElementById(`digit${n}`).value.trim())
                    .join("");

                const Data = {
                    Password: password,
                    Email:email
                };

              let response = await  fetch(`http://localhost:8080/api/Expensetracker/user/changepassword/${OTP}`,{

                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(Data)

                })
                let result = await response.text();
                     if (result === "OTP expired or not found"){
                        alert("OTP expired or not found");

                    }else if (result === "New password must be different from your current password"){
                         clearInterval(otpTimerId);
                         document.getElementById("seconds").textContent = "300s";
                         document.getElementById("OTP_popup").close();
                        alert("New password must be different from your current password");

                    }else if (result === "New password must be different from your current password"){
                        alert("Password should be uniq");
                            clearInterval(otpTimerId);
                        document.getElementById("seconds").textContent = "300s";
                        document.getElementById("OTP_popup").close();

                    } else if (result === "Password updated successfully"){
                        alert("Password updated successfully");
                        window.location.href = "index.html";
                    }
            }

            document.getElementById("Varify-Btn").addEventListener("click",sendOTPAndChangePassword);
            document.getElementById("Resend-Btn").addEventListener("click",changePassword);
            document.getElementById("changePassword-Btn").addEventListener("click",changePassword)