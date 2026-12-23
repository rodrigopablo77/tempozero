import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import {
  getOrganizationAnalytics,
  parseAnalyticsStatusFilter,
} from "@/modules/analytics/registrations";
import { PageIntro } from "../listing";

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const session = await auth();
  if (!session?.organizationId) redirect("/admin/elegir");

  const params = await searchParams;
  const status = parseAnalyticsStatusFilter(params.status);
  const analytics = await getOrganizationAnalytics(session.organizationId, status);
  const maxEventCount = Math.max(1, ...analytics.byEvent.map((item) => item.count));
  const maxSponsorCount = Math.max(1, ...analytics.bySponsor.map((item) => item.count));
  const title = session.role === "organizer" ? "Analítica Organizador" : "Analítica";

  return (
    <div className="stack">
      <PageIntro
        title={title}
        lede="Contador de participantes por evento y comparación de inscritos que llegaron por el link de un patrocinador."
      />

      <section className="card">
        <search>
          <form method="get" className="analytics-filters" aria-labelledby="analytics-filter-heading">
            <h2 id="analytics-filter-heading">Filtrar inscritos</h2>
            <fieldset>
              <legend>Estatus</legend>
              <label className="switch-row" htmlFor="analytics-status-all">
                <input
                  id="analytics-status-all"
                  type="radio"
                  name="status"
                  value="all"
                  defaultChecked={status === "all"}
                />
                Todos
              </label>
              <label className="switch-row" htmlFor="analytics-status-pending">
                <input
                  id="analytics-status-pending"
                  type="radio"
                  name="status"
                  value="pending_payment"
                  defaultChecked={status === "pending_payment"}
                />
                Pendiente de pago
              </label>
              <label className="switch-row" htmlFor="analytics-status-confirmed">
                <input
                  id="analytics-status-confirmed"
                  type="radio"
                  name="status"
                  value="confirmed"
                  defaultChecked={status === "confirmed"}
                />
                Confirmada
              </label>
            </fieldset>
            <button type="submit">Filtrar</button>
          </form>
        </search>
      </section>

      <section className="card">
        <div className="stats">
          <p className="stat">
            <strong>{analytics.totalParticipants}</strong>
            <span>Participantes totales</span>
          </p>
          <p className="stat">
            <strong>{analytics.eventsWithParticipants}</strong>
            <span>Eventos con inscritos</span>
          </p>
          <p className="stat">
            <strong>{analytics.totalSponsorParticipants}</strong>
            <span>Inscritos vía patrocinador</span>
          </p>
        </div>
      </section>

      <section className="card stack">
        <h2>Participantes por evento</h2>
        {analytics.byEvent.length === 0 ? (
          <p className="empty">Aún no hay eventos registrados en la organización.</p>
        ) : (
          <figure className="analytics-chart">
            <figcaption>Gráfica de participantes por evento</figcaption>
            <ul className="analytics-bars" role="list">
              {analytics.byEvent.map((item) => {
                const pct = Math.round((item.count / maxEventCount) * 100);
                return (
                  <li key={item.eventId} className="analytics-bar-row">
                    <div className="analytics-bar-head">
                      <span>{item.eventName}</span>
                      <strong>{item.count}</strong>
                    </div>
                    <div className="analytics-bar-track" aria-hidden="true">
                      <div
                        className="analytics-bar-fill"
                        style={{ width: `${item.count > 0 ? Math.max(pct, 4) : 0}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
            <table>
              <caption>Participantes por evento</caption>
              <thead>
                <tr>
                  <th scope="col">Evento</th>
                  <th scope="col">Participantes</th>
                </tr>
              </thead>
              <tbody>
                {analytics.byEvent.map((item) => (
                  <tr key={item.eventId}>
                    <th scope="row">{item.eventName}</th>
                    <td>{item.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </figure>
        )}
      </section>

      <section className="card stack">
        <h2>Comparativa de inscritos por patrocinador</h2>
        {analytics.bySponsor.length === 0 ? (
          <p className="empty">
            Todavía no hay inscripciones registradas desde el link de un patrocinador (?sponsor=&lt;id&gt;).
          </p>
        ) : (
          <figure className="analytics-chart">
            <figcaption>Gráfico de inscritos por patrocinador</figcaption>
            <ul className="analytics-bars" role="list">
              {analytics.bySponsor.map((item) => {
                const pct = Math.round((item.count / maxSponsorCount) * 100);
                return (
                  <li key={`${item.eventId}:${item.sponsorId}`} className="analytics-bar-row">
                    <div className="analytics-bar-head">
                      <span>
                        {item.sponsorName} <span className="hint">· {item.eventName}</span>
                      </span>
                      <strong>{item.count}</strong>
                    </div>
                    <div className="analytics-bar-track" aria-hidden="true">
                      <div
                        className="analytics-bar-fill is-sponsor"
                        style={{ width: `${Math.max(pct, 4)}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
            <table>
              <caption>Inscritos por patrocinador</caption>
              <thead>
                <tr>
                  <th scope="col">Patrocinador</th>
                  <th scope="col">Evento</th>
                  <th scope="col">Inscritos</th>
                </tr>
              </thead>
              <tbody>
                {analytics.bySponsor.map((item) => (
                  <tr key={`${item.eventId}:${item.sponsorId}`}>
                    <th scope="row">{item.sponsorName}</th>
                    <td>{item.eventName}</td>
                    <td>{item.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </figure>
        )}
      </section>
    </div>
  );
}
