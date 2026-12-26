import type { FamiliaId } from './emociones'

// Descripciones largas de la rueda, de lo general a lo concreto: la familia explica qué es,
// la rama acota y ayuda a elegir entre sus dos matices, y el matiz permite reconocerse.
// Se habla de tú y sin diagnosticar: «suele», «puede». Sin jerga y sin marcar género.

export interface TextoFamilia {
  /** Qué es y para qué sirve. */
  texto: string
  /** Dónde se suele notar. */
  cuerpo: string
  /** Una descripción por rama, con el nombre de `emociones.ts`. */
  ramas: Record<string, string>
  matices: Record<string, TextoMatiz>
}

export interface TextoMatiz {
  /** Cuándo elegirlo frente a su pareja. Empieza por «si». */
  clave: string
  texto: string
  /** Cómo suena por dentro, en primera persona. */
  suena: string
  /** Con qué se confunde y a dónde mirar entonces. */
  distinto: string
  /** Solo donde callarlo sería un riesgo: a quién acudir. */
  ayuda?: string
}

const AYUDA_024 =
  'Si dura días o piensas en hacerte daño, no lo lleves a solas. En España, el 024 atiende gratis a cualquier hora. Si hay peligro ahora, llama al 112.'

export const DESCRIPCIONES: Record<FamiliaId, TextoFamilia> = {
  calma: {
    texto:
      'No tienes que vigilar, demostrar ni arreglar nada. La calma no es ausencia de emoción: se nota, y sirve para descansar y recuperar fuerzas. Puede durar poco y seguir siendo de verdad.',
    cuerpo: 'respiración lenta, hombros sueltos, mandíbula sin apretar',
    ramas: {
      Serenidad:
        'La tensión afloja y el cuerpo deja de estar en guardia. Puede llegar después de un esfuerzo o de un susto, o simplemente porque ahora no hay nada urgente.',
      Aceptación:
        'Ves las cosas como son y dejas de gastar fuerzas en que fueran otras. Aceptar no es que te guste ni rendirte: es partir de lo que hay.',
      Vínculo:
        'Con alguien puedes estar sin protegerte. Puede ser una persona presente, alguien en quien piensas o también un animal.',
    },
    matices: {
      Alivio: {
        clave: 'si acabas de soltar un peso',
        texto: 'Algo que te preocupaba o te dolía ha terminado, o no ha sido tan malo como temías. La tensión baja de golpe, y a veces vienen ganas de llorar o de reír.',
        suena: 'Menos mal. Ya está.',
        distinto: 'Si no venías de ninguna tensión y solo estás a gusto, se acerca más a descanso.',
      },
      Descanso: {
        clave: 'si estás a gusto sin que haya pasado nada',
        texto: 'El cuerpo y la cabeza paran, y no sientes que debas estar haciendo otra cosa. No hace falta habérselo ganado.',
        suena: 'Ahora mismo no tengo que hacer nada.',
        distinto: 'Si has parado pero todo te da igual, quizá sea apatía, en tristeza.',
      },
      Seguridad: {
        clave: 'si notas suelo firme ahora',
        texto: 'Sientes que estás a salvo o que podrás con lo que venga. No significa tenerlo todo controlado, sino confiar en que hay dónde apoyarse.',
        suena: 'Pase lo que pase, tengo dónde agarrarme.',
        distinto: 'Si lo que sientes es que tú vales para algo concreto, mira confianza, en alegría.',
      },
      Esperanza: {
        clave: 'si crees que puede ir a mejor',
        texto: 'Lo de ahora puede ser difícil, pero ves una salida posible. Convive bien con la duda: no necesitas saber cómo acabará.',
        suena: 'Aún no está bien, pero puede estarlo.',
        distinto: 'Si lo que viene ya te hace saltar de ganas, se parece más a entusiasmo, en alegría.',
      },
      Ternura: {
        clave: 'si alguien te ablanda y te sale cuidar',
        texto: 'Algo pequeño o frágil de alguien te conmueve y te sale tratarlo con delicadeza. También puedes sentirla hacia ti.',
        suena: 'Me dan ganas de darle un abrazo.',
        distinto: 'Si lo que notas es confianza entre los dos, más que ganas de cuidar, mira cercanía.',
      },
      Cercanía: {
        clave: 'si te sientes en confianza con alguien',
        texto: 'Puedes mostrarte como eres y sientes que la otra persona te recibe. Ocurre hablando de algo importante o compartiendo un silencio cómodo.',
        suena: 'Con esta persona no tengo que fingir.',
        distinto: 'Si lo que pesa es el agradecimiento por algo que te han dado, mira gratitud, en alegría.',
      },
    },
  },
  alegria: {
    texto:
      'Está pasando algo bueno para ti y quieres que siga. La alegría te acerca a otras personas y te da energía para repetir lo que te sienta bien. No hace falta que sea grande ni que todo lo demás vaya bien.',
    cuerpo: 'sonrisa que sale sola, calor en el pecho, ganas de moverte o de contarlo',
    ramas: {
      Ilusión: 'La alegría mira hacia delante. Algo que aún no tienes o no conoces te llama y te pone en marcha.',
      Disfrute: 'La alegría está en lo que ocurre ahora. No piensas en lo siguiente porque lo de este momento ya te llena.',
      Orgullo: 'Reconoces algo bueno que has hecho o que hay en ti. No necesita que nadie quede por debajo.',
    },
    matices: {
      Entusiasmo: {
        clave: 'si ya quieres empezar',
        texto: 'Algo que viene te da mucha energía y cuesta esperar. Empuja a decir que sí, así que conviene mirar también cuánto puedes abarcar.',
        suena: '¡Qué ganas! ¿Cuándo empezamos?',
        distinto: 'Si la energía es más de tensión que de ganas, quizá sean nervios, en miedo.',
      },
      Curiosidad: {
        clave: 'si quieres saber más',
        texto: 'Algo te llama la atención y quieres mirarlo de cerca, preguntar o probar. No necesitas que salga bien: te basta con descubrirlo.',
        suena: '¿Y esto cómo será?',
        distinto: 'Si necesitas saberlo para poder estar en calma, se parece más a preocupación, en miedo.',
      },
      Diversión: {
        clave: 'si te ríes o juegas',
        texto: 'Lo que haces te entretiene y te quita peso. Hay risa, juego o ligereza, y el tiempo pasa sin que te des cuenta.',
        suena: 'Me lo estoy pasando bien.',
        distinto: 'Si la broma te sirve para no notar otra cosa, prueba a mirar qué hay debajo.',
      },
      Gratitud: {
        clave: 'si valoras algo que has recibido',
        texto: 'Te das cuenta de algo bueno que te ha llegado, de una persona o de la vida, y lo aprecias. No es una deuda ni una obligación.',
        suena: 'Qué suerte tener esto.',
        distinto: 'Si sientes que deberías agradecerlo pero no te sale, quizá sea mala conciencia, en vergüenza.',
      },
      Logro: {
        clave: 'si has conseguido algo que costaba',
        texto: 'Has llegado a algo con tu esfuerzo y lo reconoces como tuyo. Cuenta también lo pequeño, como haber dicho que no o haber pedido ayuda.',
        suena: 'Lo he hecho yo.',
        distinto: 'Si sobre todo sientes que ya ha pasado lo difícil, se acerca más a alivio, en calma.',
      },
      Confianza: {
        clave: 'si crees en lo que puedes hacer',
        texto: 'Sientes que puedes con lo que tienes delante, aunque no sea perfecto. Se apoya en lo que ya has hecho otras veces.',
        suena: 'Puedo con esto.',
        distinto: 'Si lo que te sostiene es la situación o quien te acompaña, mira seguridad, en calma.',
      },
    },
  },
  desconcierto: {
    texto:
      'Lo que ocurre no coincide con lo que esperabas y todavía no sabes qué pensar ni qué hacer. Es una señal para parar y mirar mejor, no un fallo tuyo. A veces es la primera capa y debajo hay otra emoción que aún no tiene nombre.',
    cuerpo: 'ceño fruncido, cabeza espesa, cuerpo quieto, como en pausa',
    ramas: {
      Confusión: 'Te falta una pieza para entender lo que pasa, fuera o dentro de ti. Las ideas se mezclan o no llegan, y cuesta explicarse.',
      Ambivalencia:
        'Dos partes de ti tiran en direcciones distintas, y las dos tienen sus razones. Es muy común ante lo que importa: querer algo y temerlo, o querer a alguien y enfadarte con esa persona.',
      Sorpresa: 'Algo inesperado te para un instante. Dura poco y enseguida suele dar paso a otra emoción, agradable o no.',
    },
    matices: {
      Extrañeza: {
        clave: 'si algo no te cuadra',
        texto: 'Lo conocido se vuelve raro: una persona, un lugar o tu propia reacción no son como sueles verlos. Notas que algo no encaja, aunque no sepas decir qué.',
        suena: 'Aquí hay algo raro.',
        distinto: 'Si crees que alguien no está siendo claro contigo, mira desconfianza, en rechazo.',
      },
      Bloqueo: {
        clave: 'si te quedas en blanco',
        texto: 'Quieres pensar, hablar o moverte y no te sale. Suele pasar cuando llega demasiado a la vez. No es falta de interés ni de voluntad.',
        suena: 'No me sale nada.',
        distinto: 'Si lo que te paraliza es sentirte en peligro, mira alarma o pánico, en miedo.',
      },
      Indecisión: {
        clave: 'si tienes que elegir y no puedes',
        texto: 'Hay una decisión delante y vas de una opción a otra sin quedarte en ninguna. Elegir una es perder la otra, y eso pesa. Puede que falte información, o que ninguna opción te convenza.',
        suena: '¿Y si me equivoco? Mejor lo pienso un poco más.',
        distinto: 'Si no hay nada que decidir y aun así sientes dos cosas opuestas, mira contradicción.',
      },
      Contradicción: {
        clave: 'si sientes dos cosas opuestas a la vez',
        texto: 'Dos sentimientos que parecen incompatibles están presentes al mismo tiempo, y ninguno es mentira. Puedes alegrarte por alguien y sentir envidia, o tener alivio y pena por un mismo final. No tienes que quedarte con uno.',
        suena: 'Quiero que venga y quiero que me deje en paz.',
        distinto: 'Si lo que te aprieta es tener que escoger entre dos caminos, mira indecisión.',
      },
      Asombro: {
        clave: 'si te deja con la boca abierta',
        texto: 'Algo es más grande, más bello o más increíble de lo que imaginabas, y te quedas mirando. No tienes prisa por entenderlo.',
        suena: 'No me lo puedo creer.',
        distinto: 'Si además quieres investigarlo, se acerca a curiosidad, en alegría.',
      },
      Sobresalto: {
        clave: 'si el cuerpo ha dado un salto',
        texto: 'Un ruido, una noticia o un gesto llegan de golpe y el cuerpo reacciona antes que la cabeza. Aunque ya haya pasado, puede tardar unos minutos en bajar.',
        suena: '¡Uf, qué susto!',
        distinto: 'Si el susto pasa y sigues buscando el peligro, mira alarma, en miedo.',
      },
    },
  },
  miedo: {
    texto:
      'Sientes que algo que te importa puede salir dañado: tu cuerpo, una relación, tu trabajo o tu imagen. El miedo te prepara para protegerte. Sentirlo no quiere decir que el peligro sea tan grande como parece, ni que te falte valor.',
    cuerpo: 'corazón rápido, respiración corta, tensión, nudo en el estómago',
    ramas: {
      Inquietud: 'El peligro no está aquí, está en lo que imaginas que puede pasar. La cabeza o el cuerpo se adelantan para que nada te pille por sorpresa.',
      Inseguridad: 'El miedo apunta hacia ti: temes no saber, no poder o no gustar. Suele aparecer cuando te comparas o sientes que te evalúan.',
      Peligro: 'Notas una amenaza cerca, aquí y ahora, y el cuerpo se prepara para huir, defenderse o quedarse quieto.',
    },
    matices: {
      Preocupación: {
        clave: 'si le das vueltas con la cabeza',
        texto: 'Repasas una y otra vez lo que podría salir mal. Parece que así te preparas, pero muchas veces la misma idea vuelve sin llegar a una solución.',
        suena: '¿Y si pasa? ¿Y si luego…?',
        distinto: 'Si lo notas más en el cuerpo que en los pensamientos, mira nervios.',
      },
      Nervios: {
        clave: 'si lo notas sobre todo en el cuerpo',
        texto: 'El cuerpo se activa ante algo que se acerca: una conversación, una cita, una espera. Cuesta parar, comer o dormir.',
        suena: 'No puedo quedarme en el sitio.',
        distinto: 'Si te apetece lo que viene, quizá haya también entusiasmo, en alegría.',
      },
      Duda: {
        clave: 'si no te fías de tu criterio',
        texto: 'No sabes si lo que haces, piensas o sientes está bien, y buscas que alguien te lo confirme. La pregunta es sobre algo concreto, no sobre todo lo que eres.',
        suena: '¿Lo estaré haciendo bien?',
        distinto: 'Si el problema es elegir entre opciones y no tu capacidad, mira indecisión, en desconcierto.',
      },
      Inferioridad: {
        clave: 'si te ves por debajo de otros',
        texto: 'Te comparas y sales perdiendo. Ves lo mejor de los demás junto a lo que menos te gusta de ti, y temes que se note.',
        suena: 'Todos saben más que yo.',
        distinto: 'Si ya no te comparas con nadie y el desprecio es hacia ti, mira autodesprecio, en vergüenza.',
      },
      Alarma: {
        clave: 'si estás alerta y buscas el peligro',
        texto: 'Algo te ha puesto en guardia y no puedes atender a nada más. Miras, escuchas y calculas qué hacer. Todavía puedes pensar y decidir.',
        suena: 'Aquí pasa algo.',
        distinto: 'Si el miedo te desborda y ya no puedes pensar, mira pánico.',
      },
      Pánico: {
        clave: 'si el miedo te desborda',
        texto: 'El miedo sube muy deprisa y parece que vas a perder el control, a ahogarte o a morir. Es muy intenso y suele bajar en unos minutos. Ayuda apoyar los pies en el suelo, soltar el aire despacio y tener a alguien al lado.',
        suena: 'No puedo más, me va a pasar algo.',
        distinto: 'Si estás muy alerta pero aún puedes pensar qué hacer, mira alarma.',
        ayuda: 'Si es la primera vez, dudas de si es otra cosa o te duele el pecho, pide atención médica. En una urgencia, llama al 112.',
      },
    },
  },
  enfado: {
    texto:
      'Algo te parece injusto, invade tu espacio o te impide llegar a lo que quieres. El enfado te da fuerza para defenderte y poner límites. Sentirlo no es lo mismo que atacar: puedes escucharlo y elegir después qué haces.',
    cuerpo: 'calor en la cara, mandíbula y puños apretados, voz más alta',
    ramas: {
      Irritación: 'Es un enfado de baja intensidad que se va acumulando. Cosas pequeñas molestan más de la cuenta, a menudo porque hay cansancio, hambre o ruido.',
      Frustración: 'Has puesto ganas o esperanza en algo y no sale. El enfado choca contra el obstáculo, que puede ser una situación, otra persona o tú.',
      Agravio: 'Sientes que alguien te ha hecho daño o te ha faltado al respeto. Debajo del enfado suele haber dolor.',
    },
    matices: {
      Impaciencia: {
        clave: 'si todo va demasiado lento',
        texto: 'Quieres que algo termine o llegue ya, y la espera se te hace insoportable. Aparecen ganas de interrumpir, de acelerar o de hacerlo tú.',
        suena: '¿Falta mucho?',
        distinto: 'Si la espera te asusta más de lo que te molesta, mira nervios, en miedo.',
      },
      Fastidio: {
        clave: 'si algo te molesta y no para',
        texto: 'Algo o alguien te incomoda de forma repetida. No es grave, pero está ahí y te gasta. Suele salir en forma de queja, suspiro o comentario seco.',
        suena: 'Otra vez con lo mismo.',
        distinto: 'Si ya no puedes con ello y necesitas alejarte, mira hartazgo, en rechazo.',
      },
      Impotencia: {
        clave: 'si no está en tu mano',
        texto: 'Quieres cambiar algo que importa y nada de lo que haces sirve. Hay fuerza, pero no tiene por dónde salir. Puede acabar en llanto o en un golpe en la mesa.',
        suena: 'Haga lo que haga, da igual.',
        distinto: 'Si ya no te queda fuerza ni para enfadarte, mira desánimo, en tristeza.',
      },
      Decepción: {
        clave: 'si esperabas otra cosa',
        texto: 'Contabas con algo o con alguien y no ha respondido como creías. Se mezclan la molestia y la pena, y duele más cuanto más confiabas.',
        suena: 'De ti no me lo esperaba.',
        distinto: 'Si queda más pena que enfado, mira pérdida, en tristeza.',
      },
      Rencor: {
        clave: 'si viene de antes y no se va',
        texto: 'Un daño pasado sigue vivo y vuelve cada vez que lo recuerdas. Guardarlo puede ser una forma de protegerte para que no se repita. Reconocerlo no te obliga a perdonar.',
        suena: 'Eso no se me olvida.',
        distinto: 'Si el enfado es de ahora y quema, mira rabia.',
      },
      Rabia: {
        clave: 'si quema ahora mismo',
        texto: 'El enfado es muy intenso y pide salir ya: gritar, romper, golpear. Antes de hablar o decidir, suele ayudar alejarse y dejar que el cuerpo baje.',
        suena: '¡Ya basta!',
        distinto: 'Si lleva tiempo dentro y vuelve al recordarlo, mira rencor.',
      },
    },
  },
  rechazo: {
    texto:
      'Algo te resulta desagradable, dañino o excesivo y quieres apartarlo. El rechazo te protege y te ayuda a saber qué no quieres cerca. Puede ir hacia una comida, una conducta, una idea o una situación.',
    cuerpo: 'nariz arrugada, estómago revuelto, cuerpo que se echa atrás',
    ramas: {
      Aversión: 'La reacción es física y rápida: el cuerpo se aparta antes de que lo pienses. Puede causarla algo sucio, pero también un trato cruel.',
      Desagrado: 'Aquí pesa más lo que piensas que lo que nota el estómago. Algo va contra tus valores o no te parece de fiar, y tomas distancia.',
      Agobio: 'No es que sea malo, es que es demasiado: demasiada gente, demasiadas tareas, demasiado tiempo. Necesitas espacio para respirar.',
    },
    matices: {
      Asco: {
        clave: 'si se te revuelve el estómago',
        texto: 'Un olor, un sabor, una imagen o un contacto te da ganas de apartarte o de limpiarte. Es una protección muy antigua del cuerpo.',
        suena: 'Puaj, quita eso.',
        distinto: 'Si es mucho más fuerte y no soportas ni pensar en ello, mira repulsión.',
      },
      Repulsión: {
        clave: 'si no soportas tenerlo cerca',
        texto: 'El rechazo es tan fuerte que necesitas salir de ahí. A menudo lo provoca algo que han hecho, a ti o a otra persona, y que te parece inaceptable.',
        suena: 'No quiero ni verlo.',
        distinto: 'Si lo que rechazas eres tú, mira autodesprecio, en vergüenza.',
      },
      Desdén: {
        clave: 'si lo miras desde arriba',
        texto: 'Sientes que algo o alguien no merece tu atención o tu respeto. A veces tapa un dolor o una envidia que cuesta más reconocer.',
        suena: 'Ni me molesto en contestar.',
        distinto: 'Si lo que hay es enfado por un daño, mira agravio, en enfado.',
      },
      Desconfianza: {
        clave: 'si no te parece de fiar',
        texto: 'Algo no te da garantías y prefieres no acercarte ni contar demasiado. Puede venir de una señal de ahora o de algo que ya te pasó antes.',
        suena: 'Aquí hay algo que no me están contando.',
        distinto: 'Si dudas de ti y no de la otra persona, mira duda, en miedo.',
      },
      Hartazgo: {
        clave: 'si llevas demasiado tiempo con ello',
        texto: 'Has aguantado muchas veces lo mismo y se ha acabado la paciencia. Suele avisar de un límite que llevaba tiempo sin decirse.',
        suena: 'Hasta aquí he llegado.',
        distinto: 'Si lo que te supera es la cantidad de cosas a la vez, mira saturación.',
      },
      Saturación: {
        clave: 'si te llega todo a la vez',
        texto: 'Hay más ruido, tareas, gente o emociones de las que puedes atender. Cualquier cosa nueva, aunque sea buena, sobra.',
        suena: 'No me cabe nada más.',
        distinto: 'Si te has quedado en blanco y no reaccionas, mira bloqueo, en desconcierto.',
      },
    },
  },
  verguenza: {
    texto:
      'Sientes que ha quedado a la vista algo tuyo que te hace menos digno de aprecio, ante otros o ante ti. Esta emoción cuida el vínculo con los demás, pero empuja a esconderse, y a escondidas crece. Que la sientas no demuestra que haya algo malo en ti.',
    cuerpo: 'calor en la cara, mirada al suelo, ganas de encogerte o desaparecer',
    ramas: {
      Exposición: 'Alguien ha visto, o crees que ha visto, algo que querías guardar para ti. La incomodidad está en las miradas, reales o imaginadas.',
      Indignidad: 'La vergüenza deja de hablar de lo que hiciste y habla de lo que eres. Es de las más dolorosas, y la que más suele aliviarse al contarla a alguien que no te juzga.',
      Culpa: 'Piensas en algo que hiciste o dejaste de hacer, no en lo que eres. Aunque pesa, es útil: señala lo que te importa y te mueve a reparar.',
    },
    matices: {
      Apuro: {
        clave: 'si es incómodo pero pequeño',
        texto: 'Un despiste, un halago o un silencio raro te hacen sentir torpe. Se pasa pronto y muchas veces acaba en risa.',
        suena: 'Tierra, trágame.',
        distinto: 'Si sientes que se burlan de ti o que has quedado mal de verdad, mira ridículo.',
      },
      Ridículo: {
        clave: 'si sientes que se ríen de ti',
        texto: 'Crees que has quedado mal delante de otros y que te miran con burla. Lo repasas después una y otra vez. Suele parecer mayor por dentro que por fuera.',
        suena: 'Qué habrán pensado de mí.',
        distinto: 'Si alguien te ha rebajado a propósito, mira humillación.',
      },
      Humillación: {
        clave: 'si alguien te ha rebajado',
        texto: 'Te han tratado como si valieras menos, a menudo delante de otros. Se mezclan la vergüenza y la rabia. Lo que te hicieron habla de su conducta, no de tu valor.',
        suena: 'Me ha hecho sentir una basura.',
        distinto: 'Si la rabia pesa más que la vergüenza, mira agravio, en enfado.',
      },
      Autodesprecio: {
        clave: 'si el juicio viene de ti',
        texto: 'Te hablas con una dureza que no usarías con nadie a quien quieres. Un fallo se convierte en una condena de toda tu persona. Es una emoción, no una descripción fiel de quién eres.',
        suena: 'Soy un desastre, no valgo para nada.',
        distinto: 'Si puedes señalar algo concreto que hiciste, mira pesar, dentro de culpa.',
        ayuda: AYUDA_024,
      },
      Pesar: {
        clave: 'si lamentas algo ya hecho',
        texto: 'Desearías haber actuado de otra manera y te duele el efecto que tuvo. Si hay algo que reparar, este sentimiento te lo está indicando.',
        suena: 'Ojalá no lo hubiera hecho.',
        distinto: 'Si lamentas algo que no dependía de ti, mira pena, en tristeza.',
      },
      'Mala conciencia': {
        clave: 'si algo sigue sin resolver',
        texto: 'Sabes, o sospechas, que no has obrado como crees que debías, y no te deja en paz. A veces señala algo que falta decir. Otras, una exigencia que no es justa contigo: vale la pena distinguirlo.',
        suena: 'Debería habérselo dicho.',
        distinto: 'Si más que lo que hiciste temes que se descubra, mira exposición.',
      },
    },
  },
  tristeza: {
    texto:
      'Has perdido algo que te importaba, o te falta: una persona, una etapa, una idea de cómo serían las cosas. La tristeza te frena para que puedas asimilarlo y avisa a los demás de que necesitas cuidado. No es debilidad ni hay que quitársela deprisa.',
    cuerpo: 'peso en el pecho, nudo en la garganta, cansancio, ganas de llorar',
    ramas: {
      Desánimo: 'Se apagan las ganas y todo cuesta más. Desde ahí el futuro parece peor de lo que quizá sea, así que no es el mejor momento para decidir cosas grandes.',
      Soledad: 'Echas en falta una conexión, y puede pasar también con gente alrededor. No depende de cuántas personas hay, sino de si sientes que alguien está contigo.',
      Pérdida: 'Algo que formaba parte de tu vida ya no está o no volverá a ser igual. Duele porque importaba, y viene por oleadas.',
    },
    matices: {
      Vacío: {
        clave: 'si sientes un hueco por dentro',
        texto: 'Es como si faltara algo dentro y nada lo llenara. A veces ni siquiera hay llanto. Puede aparecer tras una pérdida, al terminar algo importante o sin causa clara.',
        suena: 'No siento nada, y eso pesa.',
        distinto: 'Si más que un hueco es que nada te mueve a actuar, mira apatía.',
        ayuda: AYUDA_024,
      },
      Apatía: {
        clave: 'si nada te mueve',
        texto: 'Lo que antes te interesaba ahora te da igual, y empezar cualquier cosa cuesta mucho. No es pereza: las ganas a veces vuelven después de dar un paso pequeño, no antes.',
        suena: 'Me da todo igual.',
        distinto: 'Si estás a gusto sin hacer nada, puede que sea descanso, en calma.',
        ayuda: 'Si llevas así dos semanas o más, coméntalo en tu centro de salud o en tu terapia.',
      },
      Aislamiento: {
        clave: 'si hay distancia con los demás',
        texto: 'Te sientes aparte, como detrás de un cristal. Puede que te hayas ido alejando, que cueste volver o que nadie parezca entender lo que vives.',
        suena: 'Nadie sabe cómo estoy.',
        distinto: 'Si sientes que alguien concreto te ha dejado, mira abandono.',
      },
      Abandono: {
        clave: 'si alguien ha dejado de estar',
        texto: 'Contabas con alguien y sientes que se ha ido o que no ha estado cuando hacía falta. Una ausencia de hoy puede despertar otras más antiguas y doler más.',
        suena: 'Me ha dejado cuando más falta me hacía.',
        distinto: 'Si lo que domina es el enfado por cómo te ha tratado, mira agravio, en enfado.',
      },
      Pena: {
        clave: 'si duele ahora',
        texto: 'Es la tristeza directa por algo que ha pasado, a ti o a alguien a quien quieres. Pide llorar, hablar o tener compañía, más que consejos.',
        suena: 'Me duele que haya acabado así.',
        distinto: 'Si el recuerdo es también dulce, mira nostalgia.',
      },
      Nostalgia: {
        clave: 'si echas de menos otro tiempo',
        texto: 'Recuerdas con cariño algo que ya pasó, y el recuerdo es dulce y triste a la vez. Suele traerla una canción, un olor o una fecha.',
        suena: 'Qué bien estábamos entonces.',
        distinto: 'Si el recuerdo solo duele, mira pena.',
      },
    },
  },
}
