"use client";

import { useState } from "react";
import Link from "next/link";
import type { ShipmentRow } from "@/lib/portal/db";

const STATUS_LABELS: Record<string, string> = {
  before_departure: "Before Departure",
  in_transit: "In Transit",
  arrived: "Arrived",
};

type Filter = "all" | "arrived" | "active" | "before_departure" | "in_transit";

export default function BuyerShipments({ shipments }: { shipments: ShipmentRow[] }) {
  const [filter, setFilter] = useState<Filter>("all");

  const arrived = shipments.filter((s) => s.status === "arrived").length;
  const before = shipments.filter((s) => s.status === "before_departure").length;
  const transit = shipments.filter((s) => s.status === "in_transit").length;

  const cards: { key: Filter; n: number; l: string; accent?: boolean }[] = [
    { key: "arrived", n: arrived, l: "Completed - Arrived", accent: true },
    { key: "active", n: before + transit, l: "Active Order" },
    { key: "before_departure", n: before, l: "Before Departure" },
    { key: "in_transit", n: transit, l: "In Transit" },
  ];

  const shown = shipments.filter((s) => {
    if (filter === "all") return true;
    if (filter === "active") return s.status === "before_departure" || s.status === "in_transit";
    return s.status === filter;
  });

  const heading =
    filter === "all" ? "All Shipments" : cards.find((c) => c.key === filter)?.l ?? "Shipments";

  return (
    <>
      <div className="pt-stats" style={{ marginTop: 18 }}>
        {cards.map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => setFilter(filter === c.key ? "all" : c.key)}
            className={`pt-stat pt-statbtn${c.accent ? " accent" : ""}${filter === c.key ? " on" : ""}`}
          >
            <div className="n">{c.n}</div>
            <div className="l">{c.l}</div>
          </button>
        ))}
      </div>

      <div className="pt-card">
        <div className="pt-nav" style={{ minHeight: 0, marginBottom: 10 }}>
          <h2 className="pt-h2" style={{ margin: 0 }}>
            {heading} <span className="pt-muted">({shown.length})</span>
          </h2>
          {filter !== "all" ? (
            <button type="button" className="pt-btn" onClick={() => setFilter("all")}>
              All shipments
            </button>
          ) : null}
        </div>

        {shown.length === 0 ? (
          <p className="pt-muted">No shipments in this view.</p>
        ) : (
          <table className="pt-table pt-dash">
            <thead>
              <tr>
                <th>PO No.</th>
                <th>Japan Trading No.</th>
                <th>Product</th>
                <th>Origin</th>
                <th>ETA</th>
                <th>Status</th>
                <th>Documents</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((s) => (
                <tr key={s.id}>
                  <td data-label="PO No.">{s.po_no ?? "—"}</td>
                  <td data-label="Japan Trading No.">{s.jt_no}</td>
                  <td data-label="Product">{s.product ?? "—"}</td>
                  <td data-label="Origin">{s.origin ?? "—"}</td>
                  <td data-label="ETA">{s.eta ?? "—"}</td>
                  <td data-label="Status">
                    <span className={`pt-badge ${s.status}`}>{STATUS_LABELS[s.status]}</span>
                  </td>
                  <td data-label="Documents">
                    <Link className="pt-btn" href={`/portal/dashboard/shipments/${s.id}`}>
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
