const Page = ({ title }: { title: string }) => (
  <>
    <h1 className="mb-5 text-2xl font-semibold">{title}</h1>
    <div className="rounded-2xl border border-white/10 bg-[#0f0f0f] p-8 text-center text-neutral-400">
      Coming soon
    </div>
  </>
);

export const UserManagement = () => <Page title="User Management" />;
export const OrderManagement = () => <Page title="Order Management" />;
export const Reports = () => <Page title="Reports" />;