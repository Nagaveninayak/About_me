import Image from "next/image";
import codingImage from "../../public/images/codingImage.jpeg";

export function Introduction() {
  return (
    <header className="glass-card my-5 p-5">
      <div className="flex flex-row gap-x-4 items-start">
        <Image
          src={codingImage}
          alt="Nagaveni Nayak"
          className="w-12 h-12 rounded-lg mt-1 outline outline-1 outline-white/10"
        />
        <hgroup className="flex flex-col justify-center gap-1 min-w-0">
          <h2 className="tod-heading text-2xl text-balance">Nagaveni Nayak</h2>
          <p className="tod-muted text-sm">Exploring...</p>
        </hgroup>
      </div>
      <p className="text-sm font-semibold text-left tod-muted mt-3 text-pretty">
        Unboxing and Understanding as I travel through tech verse
      </p>
    </header>
  );
}
