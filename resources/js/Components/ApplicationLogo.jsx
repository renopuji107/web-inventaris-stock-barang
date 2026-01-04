export default function ApplicationLogo(props) {
    return (
        <img
            src="/assets/company-logo.png"
            alt="logo"
            className={"h-20 mx-auto " + (props.className || "")}
        />
    );
}
