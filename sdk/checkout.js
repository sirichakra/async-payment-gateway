class PaymentGateway {

  constructor(options) {
    this.options = options;
  }

  open() {

    const modal = document.createElement("div");

    modal.style.position = "fixed";
    modal.style.top = "0";
    modal.style.left = "0";
    modal.style.width = "100%";
    modal.style.height = "100%";
    modal.style.background = "rgba(0,0,0,0.6)";
    modal.style.display = "flex";
    modal.style.alignItems = "center";
    modal.style.justifyContent = "center";

    modal.innerHTML = `
      <div style="
        background:white;
        padding:30px;
        border-radius:10px;
        width:320px;
        text-align:center;
        font-family:sans-serif;
      ">
        <h2>Demo Checkout</h2>
        <p>Amount: ₹${this.options.amount/100}</p>
        <button id="payBtn">Pay Now</button>
        <br><br>
        <button id="closeBtn">Cancel</button>
      </div>
    `;

    document.body.appendChild(modal);

    document.getElementById("payBtn").onclick = () => {

      alert("Payment processing...");

      if (this.options.handler) {
        this.options.handler({
          payment_id: "demo_payment_" + Date.now()
        });
      }

      document.body.removeChild(modal);
    };

    document.getElementById("closeBtn").onclick = () => {
      document.body.removeChild(modal);
    };

  }

}

window.PaymentGateway = PaymentGateway;