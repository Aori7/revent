export default function RiriIcon({
    size = 26,
    className = "",
    ...props
}) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width={size}
            height={size}
            viewBox="0 0 32 32"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
            {...props}
        >
            {/* Ears */}
            <path d="M6 12 C1 12 1 5 7 6 L10 8" />
            <path d="M20 8 L23 6 C28 5 29 12 24 13" />

            {/* Head */}
            <path d="M4 17 C4 9 9 6 15 6 C22 6 26 11 26 17 C26 24 21 28 15 28 C8 28 4 24 4 17Z" />

            {/* Eyes */}
            <circle cx="10.5" cy="15" r="1.2" fill="currentColor" />
            <circle cx="19.5" cy="15" r="1.2" fill="currentColor" />

            {/* Nose */}
            <path
                d="M13 19 Q15 17 17 19 L15 21Z"
                fill="currentColor"
            />

            {/* Mouth and whiskers */}
            <path d="M15 21 V23 Q12 26 10 23" />
            <path d="M15 23 Q18 26 20 23" />
            <path d="M8 19 L2 18 M8 22 L2 23" />
            <path d="M22 19 L28 18 M22 22 L28 23" />

            {/* AI sparkle */}
            <path
                d="M27 1 Q27 5 31 5 Q27 5 27 9 Q27 5 23 5 Q27 5 27 1Z"
                fill="currentColor"
                strokeWidth=".8"
            />
        </svg>
    );
}