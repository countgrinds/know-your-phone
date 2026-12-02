import Image from "next/image";

export default function Logo() {
  return (
    <Image
      src="/logo.svg"
      alt="PHONEGRADE"
      width={400}
      height={110}
      priority
      className="w-[700px] h-auto"
    />
  );
}