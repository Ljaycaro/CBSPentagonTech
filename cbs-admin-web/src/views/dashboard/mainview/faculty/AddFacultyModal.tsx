import { useEffect, useState } from "react";
import { useAjax } from "../../../../hooks/useAjax";

interface Department {
    department_id: string;
    name: string;
    abbreviation: string;
}

interface CreatedFaculty {
    user: { username: string; email: string };
    tempPassword: string;
}

interface AddFacultyModalProps {
    onClose: () => void;
    onCreated: () => void;
}

const EMPTY_FORM = { school_id: "", first_name: "", last_name: "", email: "", department_id: "" };

export const AddFacultyModal = ({ onClose, onCreated }: AddFacultyModalProps) => {
    const [departments, setDepartments] = useState<Department[]>([]);
    const [form, setForm] = useState(EMPTY_FORM);
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [created, setCreated] = useState<CreatedFaculty | null>(null);
    const ajax = useAjax();

    useEffect(() => {
        const loadDepartments = async () => {
            try {
                const response = await ajax.get("admin/departments");
                if (response.error) return setError(response.error);
                setDepartments(response.data);
            } catch {
                setError("Could not load departments.");
            }
        };
        loadDepartments();
    }, []);

    const update = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
        setForm({ ...form, [e.target.name]: e.target.value });

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError(null);
        try {
            const response = await ajax.post("auth/register/faculty", {
                ...form,
                first_name: form.first_name.trim(),
                last_name: form.last_name.trim(),
                email: form.email.trim()
            });
            if (response.error) setError(response.error);
            else {
                setCreated(response as CreatedFaculty);
                onCreated();
            }
        } catch {
            setError("Could not add the faculty member.");
        }
        setSaving(false);
    };

    return (
        <>
            <div className="modal d-block" role="dialog" aria-modal="true" aria-labelledby="add-faculty-title">
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title text-primary" id="add-faculty-title">
                                {created ? "Faculty added" : "Add New Faculty"}
                            </h5>
                            <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
                        </div>

                        {created ? (
                            <>
                                <div className="modal-body">
                                    <p>Share these sign-in details. The password is shown only once.</p>
                                    <p className="mb-1"><b>Email:</b> {created.user.email}</p>
                                    <p className="mb-1"><b>Username:</b> {created.user.username}</p>
                                    <p className="mb-0"><b>Temporary password:</b> <code>{created.tempPassword}</code></p>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-primary" onClick={onClose}>Done</button>
                                </div>
                            </>
                        ) : (
                            <form onSubmit={submit}>
                                <div className="modal-body">
                                    {error && <div className="alert alert-danger py-2">{error}</div>}
                                    <div className="row g-3">
                                        <label className="col-6">First name
                                            <input className="form-control" name="first_name" value={form.first_name} onChange={update} required />
                                        </label>
                                        <label className="col-6">Last name
                                            <input className="form-control" name="last_name" value={form.last_name} onChange={update} required />
                                        </label>
                                        <label className="col-12">School ID
                                            <input className="form-control" name="school_id" value={form.school_id} onChange={update}
                                                placeholder="e.g. 202600001" pattern="20[0-9]{7}" title="9 digits, starting with the year" required />
                                        </label>
                                        <label className="col-12">Email
                                            <input className="form-control" type="email" name="email" value={form.email} onChange={update} required />
                                        </label>
                                        <label className="col-12">Department
                                            <select className="form-select" name="department_id" value={form.department_id} onChange={update} required>
                                                <option value="">Select a department</option>
                                                {departments.map(d => (
                                                    <option key={d.department_id} value={d.department_id}>{d.abbreviation} - {d.name}</option>
                                                ))}
                                            </select>
                                        </label>
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-outline-secondary" onClick={onClose}>Cancel</button>
                                    <button type="submit" className="btn btn-primary" disabled={saving}>
                                        {saving ? "Adding..." : "Add faculty"}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </div>
            <div className="modal-backdrop show" />
        </>
    );
};
