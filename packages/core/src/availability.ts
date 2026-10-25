// 칸별로 누가 되는지 모으는 계산. 히트맵 인원·명단 시트·추천 시간이 같은 집계를 쓴다.
// 응답자 순서를 그대로 유지해, 같은 사람 조합이면 항상 같은 순서의 id 목록이 나오게 한다.

export interface AvailabilityPerson {
  id: string;
  slots: readonly number[];
}

export type Availability = ReadonlyMap<number, readonly string[]>;

export function availabilityByCode(people: readonly AvailabilityPerson[]): Availability {
  const result = new Map<number, string[]>();
  for (const person of people) {
    for (const code of new Set(person.slots)) {
      const ids = result.get(code);
      if (ids) ids.push(person.id);
      else result.set(code, [person.id]);
    }
  }
  return result;
}

export function availableAt(availability: Availability, code: number): readonly string[] {
  return availability.get(code) ?? [];
}

export function missingFrom(
  people: readonly AvailabilityPerson[],
  availableIds: readonly string[],
): string[] {
  const available = new Set(availableIds);
  return people.filter((person) => !available.has(person.id)).map((person) => person.id);
}
