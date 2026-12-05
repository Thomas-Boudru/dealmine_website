const DOTS = [
  [32, 15],
  [23, 30.59],
  [41, 30.59],
  [14, 46.18],
  [32, 46.18],
  [50, 46.18],
];

const ACTIVE_DOTS = {
  essential: 1,
  professional: 3,
  business: 6,
};

export default function PricingPlanIcon({ plan, className }) {
  const activeDots = ACTIVE_DOTS[plan] ?? 1;

  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      {DOTS.map(([cx, cy], index) => {
        const isActive = index < activeDots;

        return (
          <circle
            key={index}
            cx={cx}
            cy={cy}
            r={6.5}
            fill={isActive ? "currentColor" : "none"}
            stroke={isActive ? "currentColor" : "#d4d0c9"}
            strokeWidth={1.5}
          />
        );
      })}
    </svg>
  );
}
