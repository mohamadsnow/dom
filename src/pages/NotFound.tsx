import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-7xl font-black text-purple">404</p>
      <p className="text-[#8A93A8]">هاد الصفحة ما كايناش.</p>
      <Link to="/" className="btn">Back home</Link>
    </div>
  );
}
