/** A bent metal leg of a part. */
export function Lead({ d }: { d: string }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="#69727B" strokeWidth="5.5" />
      <path d={d} stroke="#C9D0D6" strokeWidth="3.6" />
      <path d={d} transform="translate(-.8 -.5)" stroke="#fff" strokeWidth="1.1" opacity=".9" />
    </g>
  );
}
