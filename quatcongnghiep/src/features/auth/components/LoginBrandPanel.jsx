import { CheckCircle2 } from 'lucide-react';
import { Brand } from '@/components/common/branding/Brand';

const BENEFITS = [
  'Giám sát nhiệt độ, độ ẩm và lưu lượng gió theo thời gian thực.',
  'Điều khiển quạt từ xa với xác nhận trạng thái thực tế.',
  'Cảnh báo sớm sự cố thiết bị và tối ưu điện năng vận hành.',
];

/**
 * Left branding panel for split-screen LoginPage.
 */
export function LoginBrandPanel() {
  return (
    <aside className="flex flex-col justify-between bg-[#0B1F2A] p-6 text-slate-100 lg:p-10">
      <div className="space-y-6">
        <Brand
          size="default"
          className="[&_span]:text-white [&_.text-text-muted]:text-teal-200/80"
        />

        <div className="space-y-3 pt-2">
          <h1 className="text-2xl leading-tight font-bold tracking-tight text-white lg:text-3xl">
            Thông gió thông minh. Chăn nuôi hiệu quả.
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-slate-300">
            AgriVent IoT giúp trang trại chăn nuôi kiểm soát vi khí hậu chuồng trại chính xác, an
            toàn và tiết kiệm năng lượng.
          </p>
        </div>

        <div className="hidden rounded-xl border border-teal-500/20 bg-slate-900/50 p-4 lg:block">
          <svg
            viewBox="0 0 360 130"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="h-28 w-full"
          >
            <rect
              x="16"
              y="16"
              width="328"
              height="98"
              rx="8"
              stroke="#14B8A6"
              strokeOpacity="0.45"
              strokeWidth="1.5"
            />
            <path
              d="M24 44H56M24 65H66M24 86H56"
              stroke="#2DD4BF"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <rect
              x="96"
              y="34"
              width="168"
              height="62"
              rx="6"
              stroke="#94A3B8"
              strokeOpacity="0.4"
              strokeDasharray="4 4"
            />
            <circle cx="180" cy="65" r="16" stroke="#2DD4BF" strokeWidth="1.5" />
            <path
              d="M180 55V75M170 65H190"
              stroke="#2DD4BF"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx="310" cy="44" r="14" stroke="#14B8A6" strokeWidth="2" />
            <circle cx="310" cy="86" r="14" stroke="#14B8A6" strokeWidth="2" />
            <path
              d="M280 44H294M280 86H294"
              stroke="#5EEAD4"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      <ul className="mt-6 hidden space-y-2.5 text-sm text-slate-200 lg:block">
        {BENEFITS.map((item) => (
          <li key={item} className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
