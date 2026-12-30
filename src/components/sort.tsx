"use client";
/** Applies as soon as it is changed, so phones don't need a button for it. */
export const Sort = ({ value }: { value: string }) => (
  <label className="sort"><span className="sr">Sort by</span>
    <select name="sort" defaultValue={value || "new"} onChange={(e) => e.target.form?.requestSubmit()}><option value="new">Newest</option><option value="low">Low price</option><option value="high">High price</option></select>
  </label>
);
