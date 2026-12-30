/** 同一套分组标题用于文章归档、获奖记录和追星时间线。 */
export function GroupHeading({ title, count, unit }: { title: string | number; count: number; unit: string }) {
  return <h2 className="group-heading">{title}<small>{count} {unit}</small></h2>;
}
