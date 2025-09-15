function toggleRequired(set, remove) {
    set.forEach((value) => document.getElementById(value).setAttribute("required", "true"));
    remove.forEach((value) => document.getElementById(value).removeAttribute("required"));
}

function toggleButton(change) {
    const custom = document.getElementById("custom");
    const custom_btn = document.getElementById("custom_btn");
    const bulk = document.getElementById("bulk");
    const bulk_btn = document.getElementById("bulk_btn");
    custom.style.display = change ? "block" : "none";
    bulk.style.display = change ? "none" : "block";
    toggleRequired(change ? ["ips"] : ["ips1", "ips2"], change ? ["ips1", "ips2"] : ["ips"]);
    if (change) {
        custom_btn.setAttribute("disabled", "true");
        bulk_btn.removeAttribute("disabled");
    } else {
        custom_btn.removeAttribute("disabled");
        bulk_btn.setAttribute("disabled", "true");
    }
}

function changeType() {
    const type = this.type;
    type === "custom" ? toggleButton(true) : toggleButton();
}
function get_results(form) {
    const eventSource = new EventSource("/bulk-blacklist-stream");
    document.getElementById("about").style.display = "none";

    eventSource.onmessage = function (event) {
        const { data, count } = JSON.parse(event.data);
        ["zen.spamhaus.org", "b.barracudacentral.org", "bl.spamcop.net"].forEach((provider, idx) => {
            const intd = document.getElementById(`${data.ip}-${idx}`);
            if (intd) {
                intd.style.textAlign = "center";
                intd.innerHTML = " Ok ";
                intd.className = "tb-detected1";
                if (data.result) {
                    if (data.result.is_blacklisted && data.result.detected_on.some((inprovider) => inprovider.name === provider)) {
                        intd.innerHTML = " Listed ";
                        intd.className = "tb-detected";
                    }
                }
            }
        });
        ["zen.spamhaus.org", "b.barracudacentral.org", "bl.spamcop.net"].forEach((names, idx) => {
            const list = document.getElementById(`${idx + 1}-provider`);
            list.innerHTML = `Listed=${count[names]}`;
        });
    };
    eventSource.onerror = function () {
        const subBtn = document.getElementById("Submit");
        let coundown = 60;
        const timer = setInterval(() => {
            subBtn.innerHTML = `Please Wait for ${coundown} seconds`;
            if (coundown == 0) {
                clearInterval(timer);
                subBtn.innerHTML = "Check";
                subBtn.removeAttribute("disabled");
            }
            coundown--;
        }, 1000);
        subBtn.setAttribute("disabled", "true");
        eventSource.close();
        const loader = form.querySelector(".loader");
        if (loader) {
            loader.classList.remove("shown");
        }
    };
}

async function handleBulkBlacklist(event, button) {
    event.preventDefault();
    // 1. get the close parent form element
    const form = button.closest("form");
    if (!form) {
        console.error("No parent form found!");
        return;
    }

    try {
        if (form.checkValidity()) {
            const loader = form.querySelector(".loader");
            if (loader) {
                loader.classList.add("shown");
            }
            const reCaptchaToken = await grecaptcha.execute("6Lf4b68qAAAAAC-7ubJT6SZQtzOkheapS0gR4wMb", { action: "submit" });

            const formdata = new FormData(form);

            formdata.set("g-recaptcha-response", reCaptchaToken);
            document.getElementById("about").style.display = "none";

            const custom_btn = document.getElementById("custom_btn");
            if (custom_btn.getAttribute("disabled")) {
                formdata.set("type_form", "custom");
            } else {
                formdata.set("type_form", "bulk");
            }

            fetch("/get-ips", { method: "POST", body: formdata })
                .then((response) => {
                    if (!response.ok) {
                        return response.json().then((error) => {
                            // error = {"range-error"}
                            if (error["range-error"]) {
                                throw new Error(error["range-error"] || "An error occurred.");
                            } else if (error["limit-error"]) {
                                throw new Error(error["limit-error"] || "An error occurred.");
                            }
                        });
                    }
                    return response.json();
                })

                .then((response) => {
                    const ips = response.ips;
                    fetch("/get-bulkblacklist-table-template", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ips: ips }) })
                        .then((response) => response.text())
                        .then((data) => {
                            let curr_time = Date.now();
                            localStorage.setItem("startTime", Date.now() + 60000);
                            document.getElementById("error-message").innerText = "";

                            const tablediv = document.getElementById("bulkblacklist-ajax-table");
                            const tablesection = document.getElementById("table");
                            tablesection.style.display = "block";
                            tablediv.innerHTML = data;
                            get_results(form);
                        })

                        .catch((error) => {
                            console.error("Error fetching the table:", error);
                        });
                })

                .catch((error) => {
                    document.getElementById("error-message").innerText = error;
                    if (loader) {
                        loader.classList.remove("shown");
                    }
                });
        } else {
            form.reportValidity();
        }
    } catch (error) {
        console.error("An error occurred", error);
    }
}
