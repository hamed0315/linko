
import { Check, X } from "lucide-react";

const rows = [
  { label: "هزینه اولیه", paper: "چاپ مکرر و طراحی", saas: "ثبت‌نام + پنل اشتراکی", us: "پرداخت یک‌باره طراحی اختصاصی", usGood: true },
  { label: "هزینه ماهانه / سالانه", paper: "هزینه چاپ مجدد در هر تغییر", saas: "چند میلیون تومان هر سال", us: "۰ تومان (بدون اشتراک ماهانه)", usGood: true },
  { label: "تغییر آنی قیمت و موجودی", paper: "نیاز به چاپ مجدد", saas: "وابسته به سرور پلتفرم واسطه", us: "پنل اختصاصی تغییر آنی قیمت", usGood: true },
  { label: "مالکیت دامنه و برند", paper: "ندارد", saas: "معمولاً ساب‌دامین خود پلتفرم", us: "دامنه اختصاصی به نام برند شما", usGood: true },
  { label: "سرعت و استقلال", paper: "ثابت ولی بدون QR", saas: "کندی و قطعی سرور مشترک", us: "فوق‌سریع و مستقل", usGood: true },
  { label: "منو QR اختصاصی هر میز", paper: "ندارد", saas: "دارد (در پلن‌های بالاتر)", us: "دارد + آماده چاپ برای هر میز", usGood: true },
];

export function Comparison() {
  return (
    <section className="section compare-section" id="compare">
      <div className="container">
        <div className="section-heading" data-reveal>
          <span className="section-kicker">مقایسه هوشمندانه</span>
          <h2>
            چرا منوی دیجیتال QRMenu<br />
            <em>به‌جای منوی کاغذی یا پنل اشتراکی؟</em>
          </h2>
          <p>
            پلتفرم‌های اشتراکی سالانه چند میلیون تومان هزینه هاست و سرور می‌گیرند.
            ما منوی دیجیتال را یک‌بار به‌صورت اختصاصی و طراحی می‌کنیم بدون اجاره ماهانه.
          </p>
        </div>

        <div className="compare-table-wrap" data-reveal>
          <table className="compare-table">
            <thead>
              <tr>
                <th>ویژگی</th>
                <th>منوی کاغذی</th>
                <th>پلتفرم‌های اشتراکی (SaaS)</th>
                <th className="highlight-col">منوی دیجیتال QRMenu</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label}>
                  <th>{r.label}</th>
                  <td><span className="table-neutral"><X size={13} /></span> {r.paper}</td>
                  <td><span className="table-neutral"><X size={13} /></span> {r.saas}</td>
                  <td className="highlight-col">
                    <span className="table-positive"><Check size={13} /></span> {r.us}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="table-note" data-reveal>
          * در پلتفرم‌های اشتراکی، منو تا زمانی که اشتراک ماهانه/سالانه پرداخت شود فعال می‌ماند در مدل QRMenu، منوی با پرداخت یک‌باره برای همیشه مال شماست.
        </p>
      </div>
    </section>
  );
}
