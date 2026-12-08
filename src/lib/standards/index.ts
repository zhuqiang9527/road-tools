import type { CrossSectionParams, PavementType, RoadMode } from './types'
import {
  HIGHWAY_GRADES,
  URBAN_GRADES,
  HIGHWAY_SPEEDS,
  URBAN_SPEEDS,
  COLORS,
  defaultLayers,
  highwayEarthShoulder,
  highwayHardShoulder,
  highwayInnerShoulder,
  highwayLaneWidth,
  highwayLanes,
  highwayMedianWidth,
  urbanBikeLane,
  urbanInnerShoulder,
  urbanLaneWidth,
  urbanLanes,
  urbanMedian,
  urbanSeparator,
  urbanSidewalk,
} from './presets'

export * from './types'
export * from './presets'

export function defaultSpeeds(mode: RoadMode, grade: string): number[] {
  return mode === 'highway' ? HIGHWAY_SPEEDS[grade] ?? [80] : URBAN_SPEEDS[grade] ?? [40]
}

export function defaultSpeed(mode: RoadMode, grade: string): number {
  const s = defaultSpeeds(mode, grade)
  return s[0]
}

export function gradeLabel(mode: RoadMode, grade: string): string {
  const list = mode === 'highway' ? HIGHWAY_GRADES : URBAN_GRADES
  return list.find((g) => g.value === grade)?.label ?? grade
}

/** 根据模式+等级+速度生成规范默认参数 */
export function buildDefaultParams(
  mode: RoadMode,
  grade: string,
  designSpeed: number,
  pavementType: PavementType = 'asphalt',
): CrossSectionParams {
  if (mode === 'highway') {
    return {
      mode,
      grade,
      designSpeed,
      medianWidth: highwayMedianWidth(designSpeed),
      innerShoulder: highwayInnerShoulder(designSpeed),
      laneWidth: highwayLaneWidth(designSpeed),
      lanesPerDirection: highwayLanes(grade),
      hardShoulder: highwayHardShoulder(designSpeed),
      earthShoulder: highwayEarthShoulder(designSpeed),
      separatorWidth: 0,
      bikeLaneWidth: 0,
      sidewalkWidth: 0,
      curbWidth: 0,
      crossSlope: 2,
      pavementType,
      layers: defaultLayers(mode, grade, pavementType),
      roadLength: 1000,
    }
  }
  return {
    mode,
    grade,
    designSpeed,
    medianWidth: urbanMedian(grade),
    innerShoulder: urbanInnerShoulder(),
    laneWidth: urbanLaneWidth(grade, designSpeed),
    lanesPerDirection: urbanLanes(grade),
    hardShoulder: 0,
    earthShoulder: 0,
    separatorWidth: urbanSeparator(grade),
    bikeLaneWidth: urbanBikeLane(grade),
    sidewalkWidth: urbanSidewalk(grade),
    curbWidth: 0.15,
    crossSlope: 1.5,
    pavementType,
    layers: defaultLayers(mode, grade, pavementType),
    roadLength: 1000,
  }
}

/** 切换等级时保持当前路面类型，重新生成默认参数 */
export function switchGrade(
  mode: RoadMode,
  grade: string,
  designSpeed: number,
  pavementType: PavementType,
): CrossSectionParams {
  return buildDefaultParams(mode, grade, designSpeed, pavementType)
}
