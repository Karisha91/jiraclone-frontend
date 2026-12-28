import PaymentResult from "../components/PaymentResult";

// Stripe tells the server on its own, which can be a moment later than this page
const PaymentSuccessPage = () => <PaymentResult text="Thank you for upgrading. Premium can take a minute to show in Settings." />;

export default PaymentSuccessPage;
