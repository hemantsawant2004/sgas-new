import { useEffect, useMemo, useState } from "react";
import { useDeleteStudent, useStudents, useUpdateStudent } from "../hooks/useStudents";
import { FaTrashAlt } from "react-icons/fa";
import StatOverviewCard from "../../../../Components/StatOverviewCard";
import TablePagination from "../../../../Components/TablePagination";

const PAGE_SIZE = 5;

export default function StudentsPage() {
  const { data: students = [], isLoading, isError } = useStudents();
  const { mutate: updateStudent, isPending: isUpdating } = useUpdateStudent();
  const { mutate: deleteStudent, isPending: isDeleting } = useDeleteStudent();
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [username, setUsername] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredStudents = useMemo(
    () =>
      students.filter((student) =>
        student.username.toLowerCase().includes(search.toLowerCase())
      ),
    [search, students]
  );

  const paginatedStudents = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    return filteredStudents.slice(startIndex, startIndex + PAGE_SIZE);
  }, [currentPage, filteredStudents]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  useEffect(() => {
    const totalPages = Math.max(Math.ceil(filteredStudents.length / PAGE_SIZE), 1);
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, filteredStudents.length]);

  if (isLoading) {
    return <div className="py-16 text-center text-slate-500">Loading students...</div>;
  }

  if (isError) {
    return <div className="py-16 text-center text-red-600">Unable to load students.</div>;
  }

  return (
    <section className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Admin</p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">
            Manage students
          </h1>
        </div>
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by username"
          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none ring-0 transition focus:border-amber-400 md:max-w-xs dark:border-slate-700 dark:bg-slate-900"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatOverviewCard
          label="Total students"
          value={students.length}
          description="student records in the system"
          accent="bg-sky-400"
          valueClassName="text-3xl"
        />
        <StatOverviewCard
          label="Visible results"
          value={filteredStudents.length}
          description="records matching your current search"
          accent="bg-emerald-400"
          valueClassName="text-3xl"
        />
        <StatOverviewCard
          label="Editable records"
          value={students.length}
          description="students available for admin actions"
          accent="bg-pink-400"
          valueClassName="text-3xl"
        />
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
          <thead className="bg-slate-50 dark:bg-slate-950">
            <tr>
              {/* <th className="px-5 py-4 text-left font-medium text-slate-500">ID</th> */}
              <th className="px-5 py-4 text-left font-medium text-slate-500">Username</th>
          
              <th className="px-5 py-4 text-left font-medium text-slate-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {paginatedStudents.map((student) => {
              const isEditing = editingId === student.id;

              return (
                <tr key={student.id}>
                  {/* <td className="px-5 py-4 text-slate-500">{student.id}</td> */}
                  <td className="px-5 py-4">
                    {isEditing ? (
                      <input
                        value={username}
                        onChange={(event) => setUsername(event.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                      />
                    ) : (
                      <span className="font-medium text-slate-800 dark:text-white">
                        {student.username}
                      </span>
                    )}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-2">
                      {isEditing ? (
                        <>
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() => {
                              updateStudent({
                                id: student.id,
                                payload: { username, given_name: null },
                              });
                              setEditingId(null);
                            }}
                            className="rounded-xl bg-emerald-600 px-3 py-2 font-medium text-white"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="rounded-xl border border-slate-200 px-3 py-2 font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => deleteStudent(student.id)}
                            className="rounded-xl px-3 py-2 font-medium text-red-600 hover:text-red-800"
                          >
                            <FaTrashAlt/>
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <TablePagination
          currentPage={currentPage}
          totalItems={filteredStudents.length}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
        />
      </div>
    </section>
  );
}

