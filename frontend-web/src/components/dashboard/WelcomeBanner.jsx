import "../../css/dashboard/welcome-banner.css";

export default function WelcomeBanner({ name }) {
    const currentDate = new Date().toLocaleDateString(
        "en-SG",
        {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
        }
    );

    return (
        <section className="dashboard-welcome-banner">
            <div className="dashboard-welcome-content">
                <span className="dashboard-banner-date">
                    {currentDate}
                </span>

                <h1>Welcome back, {name}!</h1>

                <p>Here's your banking overview.</p>
            </div>
        </section>
    );
}