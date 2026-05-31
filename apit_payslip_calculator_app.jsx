import React, { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

function formatRs(value) {
  const amount = Number.isFinite(value) ? value : 0;
  return `Rs. ${Math.round(amount).toLocaleString("en-IN")}`;
}

function apitCalc(salary) {
  if (salary <= 150000) return { tax: 0, formula: "No tax (≤ Rs. 150,000)", slab: "Slab 1" };
  if (salary <= 233333) return { tax: Math.max(0, salary * 0.06 - 9000), formula: "(TE × 6%) − 9,000", slab: "Slab 2" };
  if (salary <= 275000) return { tax: Math.max(0, salary * 0.18 - 37000), formula: "(TE × 18%) − 37,000", slab: "Slab 3" };
  if (salary <= 316667) return { tax: Math.max(0, salary * 0.24 - 53500), formula: "(TE × 24%) − 53,500", slab: "Slab 4" };
  if (salary <= 358333) return { tax: Math.max(0, salary * 0.3 - 72500), formula: "(TE × 30%) − 72,500", slab: "Slab 5" };
  return { tax: Math.max(0, salary * 0.36 - 94000), formula: "(TE × 36%) − 94,000", slab: "Slab 6" };
}

function MoneyInput({ label, value, onChange, step = 1000 }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm text-slate-500">{label}</span>
      <div className="flex overflow-hidden rounded-xl border bg-white">
        <span className="flex items-center border-r bg-slate-50 px-3 text-sm text-slate-500">Rs.</span>
        <input
          type="number"
          min="0"
          step={step}
          value={value}
          onChange={(event) => onChange(Number(event.target.value) || 0)}
          className="h-10 w-full px-3 outline-none"
        />
      </div>
    </label>
  );
}

function CustomRow({ row, type, onUpdate, onRemove }) {
  return (
    <div className="grid grid-cols-[1fr_1fr_auto] items-end gap-3">
      <label className="block">
        <span className="mb-1 block text-sm text-slate-500">Label</span>
        <input
          value={row.label}
          placeholder={type === "earning" ? "Allowance name" : "Deduction name"}
          onChange={(event) => onUpdate(row.id, { label: event.target.value })}
          className="h-10 w-full rounded-xl border px-3 outline-none"
        />
      </label>
      <MoneyInput
        label="Amount"
        value={row.amount}
        onChange={(amount) => onUpdate(row.id, { amount })}
      />
      <Button variant="ghost" size="icon" onClick={() => onRemove(row.id)} className="text-red-600">
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}

function SlipRow({ label, amount, negative = false, positive = false, note }) {
  return (
    <tr className="border-b last:border-b-0">
      <td className="py-2 text-slate-500">
        {label}
        {note && <span className="float-right text-xs text-slate-400">{note}</span>}
      </td>
      <td className={`py-2 text-right font-medium ${negative ? "text-red-600" : ""} ${positive ? "text-emerald-600" : ""}`}>
        {negative ? "− " : ""}{formatRs(amount)}
      </td>
    </tr>
  );
}

export default function ApitPayslipCalculatorApp() {
  const [basic, setBasic] = useState(230000);
  const [vehicle, setVehicle] = useState(120000);
  const [stamp, setStamp] = useState(25);
  const [welfare, setWelfare] = useState(250);
  const [earnings, setEarnings] = useState([]);
  const [deductions, setDeductions] = useState([]);

  const totals = useMemo(() => {
    const extraEarnings = earnings.reduce((sum, row) => sum + (Number(row.amount) || 0), 0);
    const extraDeductions = deductions.reduce((sum, row) => sum + (Number(row.amount) || 0), 0);
    const totalEarnings = basic + vehicle + extraEarnings;
    const epf8 = basic * 0.08;
    const apit = apitCalc(totalEarnings);
    const totalDeductions = epf8 + apit.tax + stamp + welfare + extraDeductions;
    const netSalary = totalEarnings - totalDeductions;
    const employerEpf12 = basic * 0.12;
    const employerEtf3 = basic * 0.03;
    const totalCost = totalEarnings + employerEpf12 + employerEtf3;

    return { totalEarnings, epf8, apit, totalDeductions, netSalary, employerEpf12, employerEtf3, totalCost };
  }, [basic, vehicle, stamp, welfare, earnings, deductions]);

  const addEarning = () => setEarnings((rows) => [...rows, { id: crypto.randomUUID(), label: "", amount: 0 }]);
  const addDeduction = () => setDeductions((rows) => [...rows, { id: crypto.randomUUID(), label: "", amount: 0 }]);

  const updateEarning = (id, patch) => setEarnings((rows) => rows.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  const updateDeduction = (id, patch) => setDeductions((rows) => rows.map((row) => (row.id === id ? { ...row, ...patch } : row)));

  return (
    <main className="mx-auto max-w-4xl space-y-5 p-4 text-slate-900">
      <div>
        <h1 className="text-2xl font-semibold">Payslip Calculator</h1>
        <p className="text-sm text-slate-500">APIT Tax Table No. 01 with EPF, ETF, allowances, deductions, and cost-to-company summary.</p>
      </div>

      <Card className="rounded-2xl shadow-sm">
        <CardContent className="space-y-4 p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Earnings</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <MoneyInput label="Basic salary" value={basic} onChange={setBasic} />
            <MoneyInput label="Vehicle allowance" value={vehicle} onChange={setVehicle} />
          </div>
          {earnings.map((row) => <CustomRow key={row.id} row={row} type="earning" onUpdate={updateEarning} onRemove={(id) => setEarnings((rows) => rows.filter((row) => row.id !== id))} />)}
          <Button variant="outline" onClick={addEarning} className="gap-2 rounded-xl"><Plus className="h-4 w-4" /> Add allowance</Button>
        </CardContent>
      </Card>

      <Card className="rounded-2xl shadow-sm">
        <CardContent className="space-y-4 p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Fixed deductions</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <MoneyInput label="Stamp duty" value={stamp} onChange={setStamp} step={1} />
            <MoneyInput label="Welfare" value={welfare} onChange={setWelfare} step={1} />
          </div>
          {deductions.map((row) => <CustomRow key={row.id} row={row} type="deduction" onUpdate={updateDeduction} onRemove={(id) => setDeductions((rows) => rows.filter((row) => row.id !== id))} />)}
          <Button variant="outline" onClick={addDeduction} className="gap-2 rounded-xl"><Plus className="h-4 w-4" /> Add deduction</Button>
        </CardContent>
      </Card>

      <section className="grid gap-4 md:grid-cols-3">
        <Card className="rounded-2xl bg-slate-50"><CardContent className="p-5"><p className="text-sm text-slate-500">Total earnings</p><p className="text-xl font-semibold">{formatRs(totals.totalEarnings)}</p></CardContent></Card>
        <Card className="rounded-2xl bg-slate-50"><CardContent className="p-5"><p className="text-sm text-slate-500">Total deductions</p><p className="text-xl font-semibold text-red-600">{formatRs(totals.totalDeductions)}</p></CardContent></Card>
        <Card className="rounded-2xl bg-slate-50"><CardContent className="p-5"><p className="text-sm text-slate-500">Net salary</p><p className="text-xl font-semibold text-emerald-600">{formatRs(totals.netSalary)}</p></CardContent></Card>
      </section>

      <Card className="rounded-2xl shadow-sm">
        <CardContent className="p-5">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Payslip breakdown</h2>
          <table className="w-full table-fixed text-sm">
            <tbody>
              <tr><td colSpan="2" className="border-b py-2 font-medium text-slate-500">Earnings</td></tr>
              <SlipRow label="Basic salary" amount={basic} />
              <SlipRow label="Vehicle allowance" amount={vehicle} />
              {earnings.map((row) => <SlipRow key={row.id} label={row.label || "Allowance"} amount={row.amount} />)}
              <tr className="border-t"><td className="py-3 font-semibold">Total earnings (TE)</td><td className="py-3 text-right font-semibold">{formatRs(totals.totalEarnings)}</td></tr>

              <tr><td colSpan="2" className="border-b py-2 pt-5 font-medium text-slate-500">Deductions</td></tr>
              <SlipRow label="EPF 8%" amount={totals.epf8} negative note="Basic × 8%" />
              <SlipRow label="APIT" amount={totals.apit.tax} negative note={`${totals.apit.formula} [${totals.apit.slab}]`} />
              <SlipRow label="Stamp duty" amount={stamp} negative />
              <SlipRow label="Welfare" amount={welfare} negative />
              {deductions.map((row) => <SlipRow key={row.id} label={row.label || "Deduction"} amount={row.amount} negative />)}
              <tr className="border-t"><td className="py-3 font-semibold">Total deductions (TD)</td><td className="py-3 text-right font-semibold text-red-600">− {formatRs(totals.totalDeductions)}</td></tr>

              <tr><td colSpan="2" className="border-b py-2 pt-5 font-medium text-slate-500">Net salary</td></tr>
              <tr><td className="py-3 font-semibold">Net salary (TE − TD)</td><td className="py-3 text-right font-semibold text-emerald-600">{formatRs(totals.netSalary)}</td></tr>
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card className="rounded-2xl shadow-sm">
        <CardContent className="p-5">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Cost to company</h2>
          <table className="w-full table-fixed text-sm">
            <tbody>
              <SlipRow label="12% EPF (employer)" amount={totals.employerEpf12} note="Basic × 12%" />
              <SlipRow label="3% ETF (employer)" amount={totals.employerEtf3} note="Basic × 3%" />
              <SlipRow label="Total earnings (TE)" amount={totals.totalEarnings} />
              <tr className="border-t"><td className="py-3 font-semibold">Total cost to company</td><td className="py-3 text-right font-semibold">{formatRs(totals.totalCost)}</td></tr>
            </tbody>
          </table>
        </CardContent>
      </Card>
    </main>
  );
}
