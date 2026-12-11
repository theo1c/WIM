import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ItemForm from "../components/ItemForm.jsx";
import { deleteItem, fetchCategories, fetchItem, updateItem } from "../api.js";
import { LEVEL_LABELS, UNITS } from "../constants.js";
import styles from "./ItemDetailPage.module.css";

export default function ItemDetailPage() {
  const { id } = useParams(); // text from the URL, for example "3"
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false);

  // Runs again if the id in the address changes
  useEffect(() => {
    let ignore = false;
    Promise.all([fetchItem(id), fetchCategories()])
      .then(([itemData, categoriesData]) => {
        if (!ignore) {
          setItem(itemData);
          setCategories(categoriesData);
          setError(null);
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [id]);

  // The "update" of CRUD
  async function handleSave(changes) {
    const updated = await updateItem(item.id, changes);
    setItem(updated);
    setEditing(false);
  }

  async function handleDelete() {
    if (!window.confirm(`Delete "${item.name}"?`)) return;
    try {
      await deleteItem(item.id);
      navigate("/"); // back to the list after deleting
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <p className="info" data-testid="loading">
        Loading...
      </p>
    );
  }

  if (error && !item) {
    return (
      <section className="panel">
        <p className="error" data-testid="error">
          The item could not be loaded: {error}
        </p>
        <Link to="/">Back to inventory</Link>
      </section>
    );
  }

  return (
    <section className={`panel ${styles.detail}`} data-testid="detail">
      <Link to="/" className={styles.back}>
        Back to inventory
      </Link>
      {editing ? (
        <>
          <h2>Edit item</h2>
          <ItemForm
            categories={categories}
            initial={item}
            onSubmit={handleSave}
            submitLabel="Save"
            resetAfterSave={false}
            showStatus
          />
          <button className={styles.cancel} onClick={() => setEditing(false)}>
            Cancel
          </button>
        </>
      ) : (
        <>
          <h2 className={item.reordered ? styles.done : undefined} data-testid="detail-title">
            {item.name}
          </h2>
          <dl className={styles.fields}>
            <dt>Category</dt>
            <dd>{item.category_name ?? "No category"}</dd>
            <dt>Stock level</dt>
            <dd>
              <span className={`badge badge-${item.level}`}>
                {LEVEL_LABELS[item.level]}
              </span>
            </dd>
            <dt>Quantity</dt>
            <dd>
              {item.quantity} {UNITS[item.category_name] ?? "pcs"}
            </dd>
            <dt>Status</dt>
            <dd>{item.reordered ? "Reordered" : "Needs reorder"}</dd>
            <dt>ID</dt>
            <dd>{item.id}</dd>
            <dt>Created at</dt>
            <dd>{new Date(item.created_at).toLocaleString("en-GB")}</dd>
          </dl>
          {error && (
            <p className="error" data-testid="error">
              {error}
            </p>
          )}
          <div className={styles.actions}>
            <button className="btn" onClick={() => setEditing(true)} data-testid="detail-edit">
              Edit
            </button>
            <button className="btn-danger" onClick={handleDelete} data-testid="detail-delete">
              Delete
            </button>
          </div>
        </>
      )}
    </section>
  );
}
