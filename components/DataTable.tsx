type Column<T> = { header: string; accessor: keyof T | ((row: T) => React.ReactNode) };

type Props<T> = { columns: Column<T>[]; data: T[] };

export default function DataTable<T extends { id?: string }>({ columns, data }: Props<T>) {
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b">
          <tr>
            {columns.map((col, i) => (
              <th key={i} className="text-left px-4 py-3 font-semibold text-gray-600">
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="text-center py-8 text-gray-400">
                No data found
              </td>
            </tr>
          ) : (
            data.map((row, ri) => (
              <tr key={ri} className="border-b last:border-0 hover:bg-gray-50">
                {columns.map((col, ci) => (
                  <td key={ci} className="px-4 py-3 text-gray-700">
                    {typeof col.accessor === "function"
                      ? col.accessor(row)
                      : String(row[col.accessor] ?? "")}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
