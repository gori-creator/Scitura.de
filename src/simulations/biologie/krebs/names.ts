/** Namen und Texte, die Ansichten und Aufgaben teilen. */
import { L, type BiText } from '../../../sim-core/bio';
import type { Control, Phase, Therapy } from './model';

export const PHASE: Record<Phase, BiText> = {
  g1: L('G1: wachsen', 'G1: growing'),
  s: L('S: DNA verdoppeln', 'S: copying DNA'),
  g2: L('G2: Teilung vorbereiten', 'G2: preparing to divide'),
  m: L('M: Teilung', 'M: dividing'),
};

export const CONTROL: Record<Control, { title: BiText; text: BiText }> = {
  normal: {
    title: L('Kontrolle wirkt', 'Control works'),
    text: L('Die Zelle teilt sich nur nach einem Wachstumssignal. Bei Schäden kann sie anhalten oder absterben.', 'The cell divides only after a growth signal. If damaged, it can stop or die.'),
  },
  gas: {
    title: L('Gas klemmt', 'Accelerator is stuck'),
    text: L('Ein verändertes Allel genügt: Das Onkogen meldet dauerhaft „teilen“. Die Bremse wirkt noch.', 'One altered allele is enough: the oncogene keeps signalling “divide”. The brake still works.'),
  },
  bremse: {
    title: L('Bremse fällt aus', 'The brake fails'),
    text: L('Beide Allele sind ausgefallen. Die Zelle hält bei Schäden seltener an und stirbt seltener ab.', 'Both alleles have failed. The cell stops less often when damaged and dies less often.'),
  },
  beides: {
    title: L('Gas klemmt, Bremse fehlt', 'Stuck accelerator, no brake'),
    text: L('Die Teilung ist stark enthemmt. Für Krebs sind meist noch weitere Veränderungen nötig.', 'Division is strongly unchecked. Cancer usually needs further changes as well.'),
  },
};

export const STAGES: readonly { title: BiText; short: BiText; text: BiText; state: BiText }[] = [
  {
    title: L('Geordnete Schicht', 'Orderly layer'),
    short: L('Schicht', 'Layer'),
    text: L('Die Zellen liegen in einer Reihe auf der Basalmembran. Sie teilen sich nur, um Zellen zu ersetzen.', 'The cells sit in one row on the basement membrane. They divide only to replace cells.'),
    state: L('gesundes Gewebe', 'healthy tissue'),
  },
  {
    title: L('Erste Veränderung', 'First change'),
    short: L('Veränderung', 'Change'),
    text: L('Eine Zelle hat eine Veränderung im Erbgut und gibt sie weiter. Das Gewebe sieht noch fast normal aus.', 'One cell has a change in its DNA and passes it on. The tissue still looks almost normal.'),
    state: L('noch kein Tumor', 'no tumour yet'),
  },
  {
    title: L('Wucherung', 'Overgrowth'),
    short: L('Wucherung', 'Overgrowth'),
    text: L('Die Zellen häufen sich. Die Basalmembran ist unverletzt. So bleibt eine gutartige Wucherung abgegrenzt; manche bleiben so.', 'The cells pile up. The basement membrane is intact. This is how a benign growth stays contained; some remain like this.'),
    state: L('abgegrenzt, nicht eingewachsen', 'contained, not invading'),
  },
  {
    title: L('Durchbruch', 'Breakthrough'),
    short: L('Durchbruch', 'Breakthrough'),
    text: L('Zellen durchbrechen die Basalmembran und wachsen in das Nachbargewebe ein. Das ist das Kennzeichen eines bösartigen Tumors.', 'Cells break through the basement membrane and grow into the neighbouring tissue. This is the mark of a malignant tumour.'),
    state: L('bösartig', 'malignant'),
  },
  {
    title: L('Anschluss an Blutgefäße', 'Link to blood vessels'),
    short: L('Gefäße', 'Vessels'),
    text: L('Der Tumor regt neue Blutgefäße an, die zu ihm wachsen. So bekommt er Sauerstoff und Nährstoffe.', 'The tumour triggers new blood vessels that grow towards it. That supplies oxygen and nutrients.'),
    state: L('bösartig, versorgt', 'malignant, supplied'),
  },
  {
    title: L('Absiedlung (Metastase)', 'Spread (metastasis)'),
    short: L('Absiedlung', 'Spread'),
    text: L('Einzelne Zellen gelangen ins Blut oder in die Lymphe. Manche setzen sich an anderer Stelle fest und bilden dort eine Tochtergeschwulst.', 'Single cells get into the blood or lymph. Some settle elsewhere and form a secondary tumour there.'),
    state: L('bösartig, Metastasen', 'malignant, metastases'),
  },
];

export const THERAPY: Record<Therapy, { name: BiText; short: BiText; how: BiText; where: BiText; side: BiText }> = {
  op: {
    name: L('Operation', 'Surgery'),
    short: L('Operation', 'Surgery'),
    how: L('Der Tumor wird herausgeschnitten, meist mit einem Rand aus gesundem Gewebe.', 'The tumour is cut out, usually with a margin of healthy tissue.'),
    where: L('örtlich, an einer Stelle', 'local, in one place'),
    side: L('Betroffen ist das Gewebe rund um den Schnitt. Er muss verheilen.', 'The tissue around the cut is affected. It has to heal.'),
  },
  strahlen: {
    name: L('Bestrahlung', 'Radiotherapy'),
    short: L('Bestrahlung', 'Radiation'),
    how: L('Energiereiche Strahlung schädigt die DNA im bestrahlten Bereich. Zellen mit schweren Schäden sterben. Meist wird in vielen kleinen Portionen bestrahlt.', 'High-energy radiation damages the DNA in the irradiated area. Cells with severe damage die. It is usually given in many small portions.'),
    where: L('örtlich, im Bestrahlungsfeld', 'local, in the radiation field'),
    side: L('Auch gesunde Zellen im Feld werden getroffen. Sie reparieren Schäden meist besser als Tumorzellen.', 'Healthy cells in the field are hit too. They usually repair damage better than tumour cells.'),
  },
  chemo: {
    name: L('Chemotherapie', 'Chemotherapy'),
    short: L('Chemo', 'Chemo'),
    how: L('Medikamente hemmen die Zellteilung. Sie treffen vor allem Zellen, die sich häufig teilen.', 'Drugs block cell division. They mainly hit cells that divide often.'),
    where: L('im ganzen Körper', 'throughout the body'),
    side: L('Haarwurzeln, Schleimhäute und Knochenmark teilen sich auch häufig. Deshalb können Haare ausfallen, Übelkeit und weniger Blutzellen folgen. Diese Zellen erholen sich meist wieder.', 'Hair roots, mucous membranes and bone marrow divide often too. So hair loss, nausea and fewer blood cells can follow. These cells usually recover.'),
  },
  ziel: {
    name: L('Zielgerichtete Therapie', 'Targeted therapy'),
    short: L('Zielgerichtet', 'Targeted'),
    how: L('Ein Wirkstoff blockiert ein bestimmtes verändertes Eiweiß, zum Beispiel einen Empfänger, der dauernd „teilen“ meldet.', 'A drug blocks a particular altered protein, for example a receptor that keeps signalling “divide”.'),
    where: L('im ganzen Körper, wo das Ziel vorkommt', 'throughout the body, where the target is found'),
    side: L('Sie hilft nur, wenn die Tumorzellen dieses Ziel tragen. Auch hier gibt es Nebenwirkungen.', 'It only helps if the tumour cells carry this target. There are side effects here too.'),
  },
  immun: {
    name: L('Immuntherapie', 'Immunotherapy'),
    short: L('Immun', 'Immune'),
    how: L('Das Immunsystem wird unterstützt. Manche Mittel lösen eine Bremse an T-Zellen, sodass sie Tumorzellen besser erkennen und abbauen.', 'The immune system is supported. Some drugs release a brake on T cells, so they recognise and remove tumour cells better.'),
    where: L('im ganzen Körper', 'throughout the body'),
    side: L('Das Immunsystem kann auch gesundes Gewebe angreifen. Sie wirkt nicht bei jeder Krebsart.', 'The immune system may also attack healthy tissue. It does not work for every kind of cancer.'),
  },
};

export const INFO: BiText = L('Fragen zu Krebs beantwortet in Deutschland der Krebsinformationsdienst.', 'In Germany, the Cancer Information Service (Krebsinformationsdienst) answers questions about cancer.');
