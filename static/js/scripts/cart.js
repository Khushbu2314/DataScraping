function create_paypal_integration(order_url, formdata) {
  let callback_url = ""
  let cancel_url = ""
  paypal.Buttons({
    async createOrder() {
      const response = await fetch(order_url, {
        method: "POST",
        body: formdata
      });

      const data = await response.json();
      callback_url = data.callback_url
      cancel_url = data.cancel_url

      return data.order_id;
    },
    async onApprove(data) {
      formdata.append("orderID", data.orderID)
      const response = await fetch(callback_url, {
        method: "POST",
        body: formdata
      })
      try {

        const details = await response.json();
        window.location.href = details.redirect_url

      } catch (error) {
        console.error("Error capturing PayPal transaction:", error);
        alert("An error occurred while processing the payment. Please try again.");
      }
    },
    async onCancel(data) {
      window.location.href = cancel_url;
    },
  }).render('#paypal-button-container');
} 