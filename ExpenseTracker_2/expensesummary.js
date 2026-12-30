
        let ExpensePopup = document.getElementById("ExpensePopup");
        let salaryPopup = document.getElementById("SalaryPopup");
       let ADDExpens_btn  = document.getElementById("addExpense");
       let ADDIncome_btn = document.getElementById("addSalary");


        const data = JSON.parse(
            sessionStorage.getItem("userdata")
        );

        document.getElementById("greeting").textContent = "Welcome," + data[0].userName;

        ADDExpens_btn.addEventListener("click",()=>{
                ExpensePopup.showModal();
        });

        document.getElementById("XMark").addEventListener("click",()=>{
                ExpensePopup.close();
        });

        ADDIncome_btn.addEventListener("click",()=>{
                salaryPopup.showModal();
        });

        document.getElementById("XMark2").addEventListener("click",()=>{
                salaryPopup.close();
        });
        const countryCurrencies = {
            "Canada": "CAD",
            "United States": "USD",
            "United Kingdom": "GBP",
            "India": "INR",
            "Pakistan": "PKR",
            "Australia": "AUD",
            "Germany": "EUR",
            "France": "EUR",
            "Japan": "JPY",
            "China": "CNY",
            "Turkey": "TRY",
            "Saudi Arabia": "SAR",
            "United Arab Emirates": "AED",
            "Bangladesh": "BDT",
            "South Korea": "KRW",
            "Switzerland": "CHF",
            "New Zealand": "NZD",
            "Brazil": "BRL",
            "South Africa": "ZAR",
            "Singapore": "SGD"
        };

       async function displayExpenses(){
               const id = parseInt(data[0].UserID);


            let GettingExpense =  await fetch(`http://localhost:8080/api/Expensetracker/AmountOfExpense2/${id}`,{
                       method: "GET",
                           headers: {
                               "Content-Type": "application/json"
                       },
            });


            let GettingMonthlyIncome =  await fetch(`http://localhost:8080/api/Expensetracker/displayMonthlyIncome/${id}`,{
                   method: "GET",
                   headers: {
                           "Content-Type": "application/json"
                   },
           });

               let Expense =  await GettingExpense.json();
               let Income  = await GettingMonthlyIncome.json();





           if (Object.keys(Income).length === 0){
                   alert(" you did not add this month income first add income by clicking on Add Income");
                   ADDExpens_btn.disabled = true;
           }

          await ConvertCurrencyIntoCurrentLocationMooney(Income, Expense);

       }





        // add convert income into another currency
           async function ConvertCurrencyIntoCurrentLocationMooney(Income,Expense) {

              let  targetCountryCode = null;
               if (!("geolocation" in navigator)) {
                   // 1. Browser doesn't have the Geolocation API at all
                            alert("your browser does not allow location");
                   document.getElementById("selectCode").showModal();
                   document.getElementById("choose").addEventListener("click", () => {

                           // targetCountryCode = electrode(targetCountryCode);
                       targetCountryCode =  document.getElementById("userSelectedcode").value;

                           if (targetCountryCode === ""){
                               alert("Pick a currency code");
                               return;
                           }else{
                               document.getElementById("country2").value = targetCountryCode;
                               document.getElementById("country").value = targetCountryCode;
                               document.getElementById("selectCode").close();
                           }

                       convertAmount(Income, targetCountryCode, Expense);
                   })
               } else {
                   navigator.geolocation.getCurrentPosition(
                       async function (position) {
                           let latitude = position.coords.latitude;
                           let longitude = position.coords.longitude;
                           let response = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
                           let result = await response.json()
                           targetCountryCode = countryCurrencies[result.address.country];

                           document.getElementById("country2").value = targetCountryCode;
                           document.getElementById("country").value = targetCountryCode;

                            convertAmount(Income, targetCountryCode, Expense);
                       },

             function (error){
                           if(error.code === 1){
                               document.getElementById("selectCode").showModal();
                               document.getElementById("choose").addEventListener("click", () => {
                                   // targetCountryCode = electrode(targetCountryCode);
                                   targetCountryCode =  document.getElementById("userSelectedcode").value;
                                   document.getElementById("country2").value = targetCountryCode;
                                   document.getElementById("country").value = targetCountryCode;
                                   if (targetCountryCode === ""){
                                       alert("Pick a currency code");
                                       return;
                                   }else{
                                       document.getElementById("selectCode").close();
                                   }
                                   convertAmount(Income, targetCountryCode, Expense);
                               });
                           }
                       }
                       );
                    // convertAmount(Income, targetCountryCode, Expense);
               }
           }






                // conversion of amounts
                 async   function convertAmount(Income,targetCountryCode,Expense){
                        // Income conversion
                        let totalIncome = 0;

                        for (let [code,income] of Object.entries(Income)){
                            // let preConvertedCode = Income.currency;
                            if (code !== targetCountryCode){
                                let today = new Date();

                                let formattedDate = today.toISOString().split("T")[0];

                                let exchangeRate =  await  fetch(`https://api.frankfurter.dev/v2/rate/${code}/${targetCountryCode}?date=${formattedDate}`);
                                let result = await exchangeRate.json();
                                let convertedAmount = parseFloat(result.rate) * income;
                                totalIncome = convertedAmount + totalIncome;
                            }else {

                                totalIncome = totalIncome + income;
                            }

                        }
                        // ExpenseConversion
                     let totalExpense = 0;

                     for (let [currency,amount] of Object.entries(Expense)){
                         // let preConvertedCode = Income.currency;
                         if (currency !== targetCountryCode){
                             let today = new Date();

                             let formattedDate = today.toISOString().split("T")[0];

                             let exchangeRate =  await  fetch(`https://api.frankfurter.dev/v2/rate/${currency}/${targetCountryCode}?date=${formattedDate}`);
                             let result = await exchangeRate.json();

                             let convertedAmount = parseFloat(result.rate) * parseFloat(amount);
                             totalExpense = convertedAmount + totalExpense;
                         }else {
                             totalExpense = totalExpense + parseFloat(amount);
                         }

                     }


                     if (totalExpense >= totalIncome){

                         alert("Your expenses are more then Income. Now we disabled your expense button");
                         document.getElementById("addExpense").disabled = true;
                     }else {
                         document.getElementById("addExpense").disabled = false;
                     }
                     let saving = totalIncome - totalExpense;
                     if (saving < 0){
                         saving = 0;
                     }
                       totalExpense = totalExpense.toFixed(2);
                         totalIncome = totalIncome.toFixed(2);
                        saving = saving.toFixed(2);



                     // income box
                     document.getElementById("Income").textContent = totalIncome.toString();
                     document.getElementById("currency").textContent = targetCountryCode;
                     // saving box
                     document.getElementById("Expense").textContent = totalExpense.toString();
                     document.getElementById("currency2").textContent = targetCountryCode;
                     // spending
                     document.getElementById("saving").textContent = saving.toString();
                     document.getElementById("currency3").textContent = targetCountryCode;

            }


            // for AddIncome button

            async function addIncome(){



               let income =  document.getElementById("income2").value;
               let IncomeType = document.getElementById("IncomeType").value;
               let CurrencyCode =  document.getElementById("country").value;
               let SelectedDate =  document.getElementById("Date").value;

                if (!/[0-9]/.test(income)){
                    alert("Add an Income");
                    IncomeType.textContent = IncomeType;
                       CurrencyCode.textContent = CurrencyCode;
                       Date.textContent = Date;

                    return
                }
                if (IncomeType === ""|| CurrencyCode === ""){
                    alert("chose Category or CurrencyCode");
                    Date.textContent = Date;
                    income.textContent = income;
                    return
                }
                    let currentDate = new Date();
                    let day = currentDate.getDate();
                    let month = currentDate.getMonth()+1;
                    let Yreas = currentDate.getFullYear();
                    let today =  `${Yreas}-${month}-${day}`;

                if (!SelectedDate || SelectedDate > today){
                    alert("When did you get income?");
                    income.textContent = income;
                    IncomeType.textContent = IncomeType;
                    CurrencyCode.textContent = CurrencyCode;
                    return
                }


               const Data ={
                   Income : income,
                   IncomeType:IncomeType,
                   Currency : CurrencyCode,
                   SalaryReciveDate: SelectedDate
               };

                let response = await  fetch(`http://localhost:8080/api/Expensetracker/saveSalary/${parseInt(data[0].UserID)}`,{
                    method: "POST",
                    headers:{
                        "Content-Type": "application/json"
                    },
                        body: JSON.stringify(Data)

                })

                ADDExpens_btn.disabled = false;
                salaryPopup.close();
                window.location.reload();

            }
        // for AddExpense button
           async function AddExpense(){
                let itemDescription =  document.getElementById("Description").value;
                let amount = document.getElementById("price").value;
                let category =  document.getElementById("expense-category").value;
                let Merchant =  document.getElementById("Merchant").value;
                let perchesDate = document.getElementById("parchesDate").value;
                let countryCurrencyCode =  document.getElementById("country2").value;
                if (!/[0-9]/.test(amount)){
                    alert("Add an Expense");
                    // IncomeType.textContent = IncomeType;
                    // CurrencyCode.textContent = CurrencyCode;
                    Date.textContent = Date;

                    return
                }
                if (!/[a-zA-Z]/.test(itemDescription)||!/[a-zA-Z]/.test(Merchant)){
                    alert("Add merchant and Description");
                    // Date.textContent = Date;
                    // income.textContent = income;
                    return
                }
                if (countryCurrencyCode === ""){
                    alert("Select currency type");
                    return;
                }

                if (category === ""){
                    alert("Add category");
                }

                let currentDate = new Date();
                let day = currentDate.getDate();
                let month = currentDate.getMonth()+1;
                let Year = currentDate.getFullYear();
                let today =  `${Year}-${month}-${day}`;


                if (!perchesDate || perchesDate > today){
                    alert("Date is wrong try again");

                    return
                }


                const Data ={
                    expense_desc : itemDescription,
                    ExpenseType:category,
                    amount : amount,
                    Marchant: Merchant,
                    ParchesDate: perchesDate,
                    Currency: countryCurrencyCode
                };

                let response = await  fetch(`http://localhost:8080/api/Expensetracker/SaveExpense/${parseInt(data[0].UserID)}`,{
                    method: "POST",
                    headers:{
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(Data)

                })


                salaryPopup.close();
                window.location.reload();
           }


        async function lastweakExpense(useCustomDates = false) {

            const option = document.getElementById("option").value;
            const startDate = document.getElementById("firstDate").value;
            const endDate = document.getElementById("lastDate").value;

            let From = new window.Date();
            let To = new window.Date();

            if (useCustomDates && startDate !== "" && endDate !== "") {
                From = new window.Date(`${startDate}T00:00:00`);
                To = new window.Date(`${endDate}T23:59:59.999`);
            } else if (option === "month") {
                From.setDate(1);
                From.setMonth(To.getMonth() - 1);
                const maxDay = new window.Date(From.getFullYear(), From.getMonth() + 1, 0).getDate();
                From.setDate(Math.min(To.getDate(), maxDay));
            } else if (option === "year") {
                From.setFullYear(To.getFullYear() - 1);
            } else {
                From.setDate(To.getDate() - 7);
            }

            const fromDate = From.toLocaleDateString("en-CA");
            const toDate = To.toLocaleDateString("en-CA");

            const params = new URLSearchParams({
                fromDate,
                toDate,
            });
            try {


                const response = await fetch(
                    `http://localhost:8080/api/Expensetracker/LastWeakExpense/${parseInt(data[0].UserID, 10)}?${params}`,
                    {
                        method: "GET",
                        headers: {
                            "Content-Type": "application/json",
                        },
                    }
                );





                if (!response.ok) {
                    alert(`Request failed: ${response.status}`);
                    return;
                }

                let result = await response.json();


                if (result.status === 404){
                    alert("not found");
                }

                if (!Array.isArray(result) || result.length === 0) {
                    alert("no Expense found");
                    return;
                }

                const parentChild = document.querySelector("#Expense-row");
                const fragment = document.createDocumentFragment();
                parentChild.replaceChildren();



                for (const eachitem of result) {
                    const div = document.createElement("div");

                    const fields = [
                        eachitem.expense_desc,
                        eachitem.Marchant,
                        eachitem.amount,
                        eachitem.Currency,
                        eachitem.ExpenseType,
                        eachitem.ParchesDate,
                    ];

                    for (const values of fields) {
                        const span = document.createElement("span");
                        span.textContent = values ?? "Null";
                        div.appendChild(span);
                    }

                    div.classList.add("databasing");
                    fragment.appendChild(div);
                }

                parentChild.appendChild(fragment);


            }catch (err){
                console.error(err);
                alert("Could not load expenses. Please try again.");
            }
        }

                document.getElementById("option").addEventListener("change", () => {
                    lastweakExpense(false);
                });
                document.getElementById("SaveBtn").addEventListener("click", AddExpense);
                document.getElementById("SaveIncome-btn").addEventListener("click", addIncome);

                document.getElementById("lastDate").addEventListener("input", (event) => {
                    const startDate = document.getElementById("firstDate").value;
                    const endDate = document.getElementById("lastDate").value;

                    if (startDate === "" || endDate === ""){
                        document.getElementById("firstDate").value = "";
                        // startDate.dispatchEvent(new Event("change", { bubbles: true }));
                        document.getElementById("option").value = "week";
                        lastweakExpense(false);
                        return;

                    }


                lastweakExpense(true);

        });

            displayExpenses();
            lastweakExpense()

