interface CartIconProps {
  className?: string;
}

export default function CartIcon({ className }: CartIconProps) {
  return (
    <svg
      className={className}
      style={{ height: '30px', width: 'auto' }}
      fill="none"
      stroke="black"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13v6a2 2 0 002 2h7a2 2 0 002-2v-6m-9 0h9"
      />
    </svg>
  );
}