import { FAMILIAS, FAMILIAS_IDS } from './data/emociones'

/** Lo que llega escrito en el HTML. Se ve si la app tarda en cargar y lo leen los robots; la app lo sustituye. */
export function Entrada() {
  return (
    <main className="entrada mx-auto grid max-w-[620px] gap-4.5 px-4.5 py-10">
      <h1 className="text-titulo">Rueda de las emociones</h1>
      <p>
        Com estam? te ayuda a ponerle nombre a lo que sientes: partes de una emoción grande y te acercas a la palabra que
        encaja. Puedes registrar un momento, y tu diario se queda en este navegador.
      </p>
      {FAMILIAS_IDS.map((id) => {
        const f = FAMILIAS[id]
        return (
          <section key={id}>
            <h2 className="text-guia">{f.nombre}</h2>
            <p>{f.definicion}</p>
            <ul className="text-suave">
              {f.ramas.map((r) => (
                <li key={r.nombre}>
                  <strong>{r.nombre}.</strong> {r.definicion} Matices: {r.matices.join(' y ').toLowerCase()}.
                </li>
              ))}
            </ul>
          </section>
        )
      })}
      <p className="text-suave">No diagnostica ni sustituye a un profesional. En una urgencia, llama al 112.</p>
      <p>
        <a className="underline" href="https://estoyenello.app/">
          Más en Estoy en ello
        </a>
      </p>
    </main>
  )
}
