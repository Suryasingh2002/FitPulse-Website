import React from "react";

export function Button({ className, variant, size, asChild, ...props }) {
  const Comp = asChild ? "span" : "button";
  return (
    <Comp
      className={`inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 ${className}`}
      {...props}
    />
  );
}

export function DropdownMenu({ children }) { return <div>{children}</div>; }
export function DropdownMenuTrigger({ children, asChild }) { return children; }
export function DropdownMenuContent({ children }) { return <div className="absolute right-0 mt-2 w-56 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">{children}</div>; }
export function DropdownMenuItem({ children, onClick }) { return <button onClick={onClick} className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100">{children}</button>; }
export function DropdownMenuSeparator() { return <div className="h-px bg-gray-200 my-1" />; }
export function DropdownMenuLabel({ children }) { return <div className="px-4 py-2 text-xs font-semibold text-gray-500">{children}</div>; }
