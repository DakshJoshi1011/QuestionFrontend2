import React, { useState, useEffect } from 'react';
import { Toaster, toast } from 'sonner';
import * as nprogress from 'nprogress';
import 'nprogress/nprogress.css';
import { CONFIG } from './config';
import type { VaultRecord } from './types/question';

// Import services
import {
  deleteQuestion,
  patchQuestion,
  getVaultQuestions,
  getExtractRecords,
  uploadPdf,
  uploadPdfMath,
  saveReviewedQuestion,
  patchExtractQuestion
} from './services/api';

// Import hooks
import { useTaskPolling } from './hooks/useTaskPolling';

// Import shared layout components
import Sidebar from './components/shared/Sidebar';
import Header from './components/shared/Header';
// Import tab components
import GenerateQuestionsTab from './components/upload/GenerateQuestionsTab';
import PdfExtractorTab from './components/upload/PdfExtractorTab';
import ContentVaultTab from './components/vault/ContentVaultTab';
import ExtractVaultTab from './components/vault/ExtractVaultTab';
import ManualExtractionTab from './components/manual-extraction/ManualExtractionTab';
import SnipVaultTab from './components/manual-extraction/SnipVaultTab';
import QuestionVerificationWizard from './components/wizard/QuestionVerificationWizard';
import EditQuestionWizard from './components/wizard/EditQuestionWizard';


const biologyClass11Data = {
  sub_subjects: ["Botany", "Zoology", "Core Biology"],
  units: {
    "Diversity of Living Organisms": {
      chapters: {
        "The Living World": ["Biodiversity", "Need for Classification", "Three Domains of Life", "Taxonomy and Systematics", "Species Concept", "Binomial Nomenclature"],
        "Biological Classification": ["Five Kingdom Classification", "Monera", "Protista", "Fungi", "Lichens", "Viruses", "Viroids"],
        "Plant Kingdom": ["Classification of Plants", "Algae", "Bryophyta", "Pteridophyta", "Gymsomperms", "Plant Life Cycle", "Alternation of Generations"],
        "Animal Kingdom": ["Salient features of Non-Chordates", "Classification of Non Chordates", "Salient features of Chordates", "Classification of Chordates"]
      }
    },
    "Structural Organisation in Plants and Animals": {
      chapters: {
        "Morphology of Flowering Plants": ["Morphology of Root", "Morphology of Stem", "Morphology of Leaf", "Morphology of Inflorescence", "Morphology of Flower", "Morphology of Fruit", "Morphology of Seed", "Description of Family Solanaceae"],
        "Anatomy of Flowering Plants": ["Tissue Systems in Dicots", "Tissue Systems in Monocots"],
        "Structural Organisation in Animals": ["Digestive System of Frog", "Circulatory System of Frog", "Respiratory System of Frog", "Nervous System of Frog", "Reproductive System of Frog"]
      }
    },
    "Cell: Structure and Function": {
      chapters: {
        "Cell: The Unit of Life": ["Cell Theory", "Prokaryotic Cells", "Eukaryotic Cells", "Plant Cells", "Animal Cells", "Cell Membrane", "Cell Wall", "Cell Organelles", "Nucleus"],
        "Biomolecules": ["Proteins", "Carbohydrates", "Lipids", "Nucleic Acids", "Enzymes"],
        "Cell Cycle and Cell Division": ["Cell Cycle", "Mitosis", "Meiosis", "Significance of Cell Division"]
      }
    },
    "Plant Physiology": {
      chapters: {
        "Photosynthesis in Higher Plants": ["Photosynthesis as Autotrophic Nutrition", "Site of Photosynthesis", "Pigments", "Photochemical and Biosynthetic Phases", "Cyclic and non cyclic Photophosphorylation", "Chemiosmotic Hypothesis", "Photorespiration", "C3 Pathway", "C4 Pathway", "Factors Affecting Photosynthesis"],
        "Respiration in Plants": ["Exchange of Gases", "Cellular Respiration : Glycolysis", "Cellular Respiration : Fermentation", "TCA Cycle", "Electron Transport System", "Energy Relations", "Amphibolic Pathways", "Respiratory Quotient"],
        "Plant Growth and Development": ["Seed Germination", "Phases of Plant Growth", "Plant Growth Rate", "Conditions of Growth", "Differentiation", "Dedifferentiation", "Redifferentiation", "Sequence of Developmental Processes in a Plant Cell", "Growth Regulators"]
      }
    },
    "Human Physiology": {
      chapters: {
        "Breathing and Exchange of Gases": ["Respiratory System", "Mechanism of Breathing & its Regulation", "Respiratory Disorders"],
        "Body Fluids and Circulation": ["Composition of Blood", "Blood Groups", "Coagulation", "Composition of Lymph and its functions", "Heart & Blood Vessels", "Cardiac Cycle", "Cardiac output", "ECG", "Double Circulation", "Regulation of Cardiac Activity", "Cardiac Disorders"],
        "Excretory Products and Their Elimination": ["Modes of Excretion", "Human Excretory System", "Urine Formation", "Osmoregulation", "Regulation of Kidney Function", "Kidney disorders", "Dialysis", "Kidney Transplant"],
        "Locomotion and Movement": ["Types of Movement", "Skeletal Muscle", "Contractile Proteins & Muscle Contraction", "Skeletal Systems & its functions", "Joints", "Muscular Disorders"],
        "Neural Control and Coordination": ["Neuron", "Nerves", "Central Nervous System", "Peripheral Nervous System", "Visceral Nervous System", "Nerve Impulse"],
        "Chemical Coordination and Integration": ["Endocrine Glands and Hormones", "Human Endocrine System", "Hormone Action", "Endocrine Disorders"]
      }
    }
  }
};

const biologyClass12Data = {
  sub_subjects: ["Botany", "Zoology", "Core Biology"],
  units: {
    "Reproduction": {
      chapters: {
        "Sexual Reproduction in Flowering Plants": ["Anatomy of Flower", "Microsporogenesis", "Megasporogenesis", "Pollination Agencies", "Double Fertilization", "Seed and Fruit Development"],
        "Human Reproduction": ["Male Reproductive System", "Female Reproductive System", "Gametogenesis (Spermatogenesis & Oogenesis)", "Menstrual Cycle", "Fertilization and Implantation", "Pregnancy and Embryonic Development", "Parturition and Lactation"],
        "Reproductive Health": ["Reproductive Health Problems & Strategies", "Population Explosion & Birth Control", "Medical Termination of Pregnancy (MTP)", "Sexually Transmitted Diseases (STDs)", "Infertility & Assisted Reproductive Technologies (ART - IVF, ZIFT, GIFT)"]
      }
    },
    "Genetics and Evolution": {
      chapters: {
        "Principles of Inheritance and Variation": ["Mendelian Inheritance", "Deviations from Mendelism (Incomplete Dominance, Co-dominance)", "Chromosomal Theory of Inheritance", "Sex Determination", "Mutation and Pedigree Analysis", "Genetic Disorders (Mendelian & Chromosomal)"],
        "Molecular Basis of Inheritance": ["DNA and RNA Structure", "Search for Genetic Material", "DNA Replication", "Transcription", "Genetic Code", "Translation", "Regulation of Gene Expression", "Human Genome Project (HGP)", "DNA Fingerprinting"],
        "Evolution": ["Origin of Life", "Evidences for Biological Evolution", "Darwin's Theory & Modern Synthetic Theory", "Mechanism of Evolution (Mutation & Gene Flow)", "Hardy-Weinberg Principle", "Adaptive Radiation", "Human Evolution"]
      }
    },
    "Biology in Human Welfare": {
      chapters: {
        "Human Health and Diseases": ["Common Diseases in Humans (Bacterial, Viral, Protozoan)", "Basic Immunology (Innate & Acquired)", "Vaccination and Immunization", "Allergies and Autoimmunity", "AIDS and Cancer", "Drug and Alcohol Abuse"],
        "Microbes in Human Welfare": ["Microbes in Household Products", "Microbes in Industrial Production", "Sewage Treatment", "Biogas Production", "Microbes as Biocontrol Agents", "Microbes as Biofertilizers"]
      }
    },
    "Biotechnology": {
      chapters: {
        "Biotechnology: Principles and Processes": ["Principles of Biotechnology", "Tools of Recombinant DNA Technology (Restriction Enzymes, Vectors)", "Processes of Recombinant DNA Technology (PCR, Isolation, Downstream Processing)"],
        "Biotechnology and its Applications": ["Biotechnological Applications in Agriculture (Bt Cotton, RNA interference)", "Applications in Medicine (Genetically Engineered Insulin, Gene Therapy)", "Transgenic Animals", "Ethical Issues & Biopiracy"]
      }
    },
    "Ecology and Environment": {
      chapters: {
        "Organisms and Populations": ["Organism and its Environment", "Populations Attributes", "Population Growth Curves", "Population Interactions (Predation, Competition, Parasitism, Mutualism)"],
        "Ecosystem": ["Ecosystem Structure and Function", "Productivity and Decomposition", "Energy Flow & Ecological Pyramids", "Nutrient Cycling", "Ecological Succession"],
        "Biodiversity and its Conservation": ["Concepts and Patterns of Biodiversity", "Importance and Loss of Biodiversity", "Biodiversity Conservation (In-situ and Ex-situ Strategies)"]
      }
    }
  }
};

const physicsClass11Data = {
  sub_subjects: ["Basics of Physics", "Mechanics", "Bulk Properties of Matter", "Kinetic Theory of gases and Thermodynamics", "Waves & Oscillations"],
  units: {
    "Basics of Physics": {
      chapters: {
        "Basic Mathematics": ["Trignomatric ratios", "quadratic expressions", "Arthimetic and Geometric progressions", "Geneal equations of curves", "Logarithm and exponents", "Vectors"],
        "Measurment and Errors": ["Errors in Measurement and Least Count", "Significant Figures", "Rounding off a Digit", "Algebraic Operations with Significant Figures", "Error Analysis"],
        "UNITS AND DIMENSIONS": ["Units", "Fundamental and Derived Units", "Dimensions", "Uses of Dimensions"],
        "Vectors": ["Vector and Scalar Quantities", "General Points regarding Vectors", "Addition and Subtraction of Two Vectors", "Components of a Vector", "Product of Two Vectors"]
      }
    },
    "Mechanics": {
      chapters: {
        "Motion in Straight Line": ["Frame of Reference", "Motion Parameters", "Uniform Motion", "Position Time Curves", "Velocity Time Curves", "Non Uniform Motion with constant Accelertion", "Non Uniform Motion with Variable Acceleration", "Acceleration Time Curves", "Equations of Motion", "Motion Under Gravity", "Problems Involving Graphical and Calculus Approach", "Relations between motion parametrers", "Relative Motion in1D", "Projectile Motion"],
        "Motion in 2 Dimension": ["Parameters of Motion in Two Dimensions", "Equation of Trajectory", "Projectile Motion", "Horizontal Projectile Motion", "Oblique Projectile Motion", "Projectile Motion along an inclined plane", "Relative motion in Two Dimension", "River Swimmer Concept", "Umbrella Rain concept", "Velocity of Approach or Separation"],
        "Uniform Circular Motion": ["Circular Motion Parameters", "Axial Vectors", "Average and Instantaneous Angular Velocity", "Relative Angular velocity", "Angular Distance and Linear Distance", "Angular Speed and Linear Speed", "Angular Velocity and Linear Velocity", "Centripetal Acceleration", "Non-Uniform Circular Motion", "Angular Acceleration", "Net or Total Acceleration", "Equations of Motion for Constant angular Acceleration"],
        "Newton's Laws of Motion": ["Fundamental Forces in Nature", "Contact v/s Non-Contact Forces", "Ideal Pulley & Tension", "Free Body Diagrams", "Newton's First Law of Motion", "Newton's Second Law of Motion", "Newton's Third Law of Motion", "Inertial and Non-Inertial Frames", "Conservation of Linear Momentum", "Spring and Spring Force", "Concept of Equilibrium", "Constrained Motion"],
        "Friction & Newton's Laws of Motion with Friction": ["Concept of Friction", "Static Friction and Concept of Limiting Friction", "Kinetic Friction", "Angle of friction", "Applications of Friction", "Angle of Repose", "Block on Block Questions", "Circular Dynamics", "Centrifugal Force", "Banking of Roads", "Effect of Earth's Rotation on Apparent Weight"],
        "Work, Energy and Power": ["Work Done by constant force", "Work done by variable force", "Work done by gravity", "Work done by friction", "Work Done by Normal Force", "Work done by Tension", "Work Done by spring force", "Work Energy Theorem", "Conservative and Non Conservative Forces", "Potential Energy", "Conservation of Mechanical Energy", "Power", "Vertical Circular Motion"],
        "Centre of Mass, Linear Momentum, Collision": ["Centre of Mass", "Centre of Mass of Continuous Bodies", "Motion of the Centre of Mass", "Linear Momentum and its Conservation Principle", "Collision", "Elastic Collision in One Dimension", "Perfectly Inelastic Collision in One Dimension", "Coefficient of Restitution", "Elastic Collision in Two Dimensions", "Impulse and Impulsive Force", "Variable Mass Systems"],
        "Rotational Dynamics": ["Introduction to Rigid Body Dynamics", "Circular morion versus Rotational Motion", "Types of Rigid Body Motion", "Torque", "Force Couple", "Point of Application of Force", "Mechanical Equilibrium", "Toppling", "Condition for Sliding", "Moment of Inertia", "Perpendicular Axes Theorem", "Parallel Axes Theorem", "Radius of Gyration", "Pure Rotational Motion", "Rotational Kinetic Energy", "Work done by a Torque", "Angular Momentum", "Translational vs Rotational Dynamics", "Conservation of angular momentum", "Angular Impulse", "Combined Motion -- Translational and Rotational", "Kinetic Energy of a Body in Combined Rotation and Translation", "Pure Rolling", "Instantaneous Axis of Rotation", "Velocities of various points"],
        "Gravitation": ["Newton's Law of Gravitation", "Properties of Gravitational Force", "Vector form of Gravitational Force", "Universal Gravitational Constant", "Gravitational Field and Field Strength", "Acceleration due to Gravity", "Gravitational Potential Energy", "Relation b/w Gravitational Field & Potential", "Inertial and Gravitational mass", "Kepler's 1st Law - Law of Elliptical Orbits", "Kepler's 2nd Law - Law of Areas", "Kepler's 3rd Law - Harmonic Law or Law of Time Periods", "Circular Orbits", "Satellites", "Weightlessness", "Escape Velocity", "Trajectories for Different Launching Speeds"]
      }
    },
    "Bulk Properties of Matter": {
      chapters: {
        "Fluid Statics": ["Introduction to Fluid", "Density", "Specific Gravity", "Pressure", "Variation of Pressure with Depth", "Hydrostatic Paradox", "Barometer", "Pascal's Law", "Hydraulic Lift", "Archimedes' Principle", "Law of Floatation"],
        "Fluid Dynamics": ["Types of Flow", "Equation of Continuity", "Bernoulli's Theorem", "Venturimeter", "Applications of Bernoulli's Theorem", "Efflux", "Time Required to Empty the Tank"],
        "Mechanical Properties of Matter": ["Molecular Structure of a Material", "Elasticity", "Stress", "Strain", "Hooke's Law and the Modulii of Elasticity", "Relation between Longitudinal Stress and Strain", "Elastic Potential Energy of a Strained Body", "Determination of Young's Modulus in Laboratory", "Ideal Fluid", "Viscosity", "Coefficient of Viscosity", "Stoke's Law", "Terminal Velocity", "Reynold's Number", "Surface Tension", "Work Done by Surface Tension", "Surface Energy", "Excess Pressure Inside Drop", "Excess Pressure inside Bubble", "Wettability", "Contact Angle", "Capillarity"]
      }
    },
    "Kinetic Theory of gases and Thermodynamics": {
      chapters: {
        "Thermometry, Thermal Expansion and Kinetic theory of Gases": ["Thermometers and The Celsius Temperature Scale", "The Constant Volume Gas Thermometer and The Absolute Temperature Scale", "Heat and Temperature", "Thermal Expansion", "Behaviour of Gases", "Degree of Freedom", "Internal Energy of an Ideal Gas", "Law of Equipartition of Energy", "Molar Heat Capacity", "Kinetic Theory of Gases"],
        "Laws of Thermodynamics": ["The First Law of Thermodynamics", "Further Explanation of Three Terms Used in First Law", "Different Thermodynamic Processes", "Heat Engine and its Efficiency", "Refrigerator", "Zeroth Law of Thermodynamics", "Second Law of Thermodynamics"],
        "Calorimetry & Heat Transfer": ["Calorimetry", "Heat Transfer"]
      }
    },
    "Waves & Oscillations": {
      chapters: {
        "Simple Harmonic Motion": ["Periodic Motion", "Simple Harmonic Motion", "SHM in Spring Mass System", "SHM as a projection of UCM", "Standard Equation of SHM", "Graphical Representation of Position, Velocity & Acceleration", "Velocity vs Displacement & Acceleration vs Displacement", "Potential Energy of Particle Performing SHM", "Kinetic Energy of Particle Performing SHM", "Total Energy of SHM", "Time Period of a Spring Mass System in Vertical Plane", "Time Period of a Spring Mass System in an Accelerating Lift", "Time Period of a Spring Mass System over an Inclined Plane", "Cutting of Springs", "Combination Of Springs", "Simple Pendulum", "Simple Pendulum in Accelerating Frame", "Compound Pendulum", "Torsional Pendulum", "Types of Oscillations"],
        "Waves": ["Introduction to Waves", "Mechanical and Non Mechanical Waves", "Treansverse and Longitudnal Waves", "1D, 2D and 3D Wave", "Travelling Wave", "Wave Parameters", "Sinusoidal Wave along +ve x-axis", "Motion Parameters of a Particle", "Superposition Principle", "Interference of Waves Going in Same Direction", "Velocity of a Wave on a String", "Power transmitted along the String", "Intensity of the Wave", "Reflection of a Wave", "Wave Propagation between Two Strings", "Transmitted and Reflected Amplitudes", "Standing Waves", "Modes of Vibration", "Sonometer", "Polarization of Waves"],
        "Sound Wave": ["The Nature and Propagation of Sound Waves", "Displacement Wave and Pressure Wave", "Speed of a Sound Wave in a Material Medium", "Speed of Sound in a Gas : Newton's Formula and Laplace's Correction", "Effect of Pressure, Temperature and Humidity on the Speed of Sound in Air", "Pitch, Loudness and Quality of Sound", "Intensity of Sound Waves", "Appearance of Sound to Human Ear", "Interference of Sound Waves", "Reflection of Sound Waves", "Organ Pipes", "Resonance Column Method", "Determination of Speed of Sound in Air", "Beats", "Diffraction", "Doppler Effect", "Sonic Booms", "Musical Scale", "Acoustics of Buildings"]
      }
    }
  }
};

const physicsClass12Data = {
  sub_subjects: ["Elctrostatics", "Current Electricity", "Magnetism", "Electromagnetic Waves", "Electromagnetic Induction and Alternating Current", "Optics", "Modern Physics", "Semiconductor Devices", "Communication Systems"],
  units: {
    "Electrostatics": {
      chapters: {
        "Electrostatics": ["Introduction to Charges", "Methods of electrification properties of charges", "Coloumb's law & Applications", "Equilibrium of charges & Problems", "Electric lines of force", "Electric field due to point & multiple charges", "Applications of electric intensity", "Electric dipole and its concept", "Electric Flux & Gauss law", "Applications of Gauss Law", "Electric potential", "Potential due to point charge & multipole charges", "points of zero potential", "Relation between E & V", "equipotential surfaces", "Potential due to continuous charge distribution", "applications of Potential due to continuous charge distribution", "Dielectrics and polarization"],
        "Capacitance": ["Types of capacitors", "parallel plate capacitor with & without dielectric", "Series & parallel combination of capacitors", "Energy stored in capacitor", "Energy stored in capacitor, with and without dielectric", "Effect of dielectric force between plates of capacitor", "Van de graph Generator"]
      }
    },
    "Current Electricity": {
      chapters: {
        "Current Electricity": ["Introduction Electric Current", "Electric Current", "Density (J=nevd relation) & applications", "Ohm's law & applications", "Series and parallel combination of resistance", "Applications of series and parallel combination of resistors", "Colour coding for resistors, problems", "Emf of cell", "internal resistance", "Back emf", "Potential difference", "Grouping of cells problems", "Electric energy", "Power", "Kirchoff's law & applications", "Wheat Stone Bridge", "Meter bridge", "Potentiometer"]
      }
    },
    "Magnetism": {
      chapters: {
        "Magnetism and Matter": ["Magnetic moment", "Coulombs inverse squarelaw", "applications of Coloumb's Inverse Law", "Magnetic fields", "Magnetic field lines", "The bar magnet as an equivalent solenoid", "The magnetic Dipole in uniform field", "torque on the dipole", "Potential Energy of the dipole", "Time period of oscillations of a bar magnet in a uniform magnetic field", "Magnetic induction due to a bar magnet on axial line", "Magnetic induction due to a bar magnet on equitorial line", "Gauss's law in magnetism", "The Earth's magnetic field", "Magnetic elements of the earth", "Dip circle", "Magnetisation and Magnetic Intensity", "Type of magnetic materials and their properties", "Para, Dia and Ferro magnetism", "Hysteresis loop", "Electromagnets and permanent magnets"],
        "Moving charges and magnetism": ["Introduction", "sources of fields", "motion of charge in a magnetic field", "Lorentz force", "Cyclotron", "Force on a current carrying conductor placed in a magnetic field", "Flemmings left hand rule", "Biot savart law", "Expression for field on the axis of circular coil carrying current", "field at the centre of circular coil", "Magnetic field due to combination of straight and circular conducters", "Ampere's circuital law and its applications", "Magnetic induction due to Solenoid and Torroid", "Force between two long straight parallel conductors carrying current", "Torque on current loop in a uniform magnetic field", "Principle, construction and working of Moving coil galvanometer", "Converting moving coil galvanometer into ammeter and voltmeter", "Tangent Galvanometer", "Comparision between Moving coil galvanometer & tangent galvanometer"]
      }
    },
    "Electromagnetic Waves": {
      chapters: {
        "Electromagnetic Waves": ["Introduction", "displacement current", "Souces and nature of electromagnetic waves", "Electromagnetic spectrum", "Electro magnetic wave pressure", "energy density and intensity"]
      }
    },
    "Electromagnetic Induction and Alternating Current": {
      chapters: {
        "Electromagnetic Induction": ["Introduction", "Faraday's experiments", "Magnetic flux & Change in flux", "Faraday's law", "Induced E.M.F & Lenz law", "Motional E.M.F", "Flemings right hand rule", "Applications of motional EMF", "Eddy currents", "Self inductance and its applications", "Mutual inductance and its applications", "A.C Generator"],
        "Alternating Current": ["Introduction", "Instantaneous, Maximum, Peak, average and RMS values of A.C", "A.C applied to pure resistor", "A.C applied to pure inductor", "A.C applied to pure capacitor", "L - C Circuits", "L - R Circuits", "C -- R Circuits", "L - C -- R series resonant circuit Band width and Q-factor", "L - C, oscillations", "Principle of transformer"]
      }
    },
    "Optics": {
      chapters: {
        "Ray Optics": ["Introduction", "Reflection of light at plane mirrors", "Reflection of light by spherical mirrors", "Refraction and Refractive index", "Law of Refraction (Snell's Law)", "Single Refraction from Plane Surface", "Shift due to a Glass Slab", "Critical angle and total internal reflection", "Refraction of light at spherical surfaces", "Combination of Lenses and combination lens and mirror", "Refraction through Prism Thin Prism", "Dispersion of light", "Dispersive power", "Dispersion without Average Deviation and Average Deviation without Dispersion", "Spectrum", "Kinds of Spectra", "Ultraviolet and Infrared Spectrum", "Spectrometer", "Rainbow", "Natural Phenomena due to sunlight", "The eye", "Defects of Vision", "Simple microscope", "Compound microscope", "Astronomical and terrestrial telescope", "Resolving Power of Telescope and microscope"],
        "Wave Optics": ["Theories of light", "Wave front and Huygen's principle", "Huygens explanation of reflection", "refraction of plane waves at plane surface", "Doppler effect", "coherent and in coherent waves", "Interference and conditions", "young's double slit Experiment", "Application of Interference of Light", "Introduction", "Concept of Diffraction and examples", "Fresnel and fraunhoffer diffraction", "applications of diffraction", "Fraunhoffer Diffraction at single slit", "Resolving power of a telescope and microscope", "Concepts of polarization", "Polarisation of light by scattering", "Reflection and Refraction, Double refraction"]
      }
    },
    "Modern Physics": {
      chapters: {
        "Atomic Physics": ["Introduction", "Properties of Photons and electron", "Photo electric effect", "Dual nature of matter - Debroglie's wavelength", "X-ray concept (Daun-Hant law and Moseley's law)", "Davisson-Germer Experiment", "Rutherford's model of atom", "Bohr model of hydrogen atom", "Hydrogen spectrum", "De broglie's explanation of bohr's second postulate"],
        "Nuclear Physics": ["Nucleus", "discovery of neutron", "defect and binding energy", "Natural radio activity, Half life, mean life, Radio activity & Application", "Nuclear forces", "Nuclear fission and Chain reaction", "Nuclear reactor", "Breeder reactor", "Power reactor", "Nuclear fusion -- Energy of sun and stars", "Carbon -- Nitrogen cycle", "Proton", "Proton Cycle", "discovery of positron"]
      }
    },
    "Semiconductor Devices": {
      chapters: {
        "Semiconductor Devices": ["Introduction", "classification of materials", "band theory of solids", "Intrinsic semi conductors, Extrinsic semi conductors", "P type and N type semi conductors", "P -- N junction diode", "Opto electronic junction devices", "Transistor", "Logic gates", "Integrated circuits"]
      }
    },
    "Communication Systems": {
      chapters: {
        "Communication Systems": ["Introduction", "Different Terms Used in Communication System", "Bandwidth of Signals", "Bandwidth of Transmission Medium", "Propagation of Electromagnetic Waves or Communication Channels", "Modulation", "Amplitude Modulation", "Production of Amplitude Modulated Wave", "Detection of Amplitude of Modulated Wave"]
      }
    }
  }
};

const chemistryClass11Data = {
  sub_subjects: ["Physical Chemistry", "Inorganic Chemistry", "Organic Chemistry"],
  units: {
    "Physical Chemistry": {
      "Foundational Chemistry": {
        "Some Basic Basic Principles of Chemistry": ["Chemistry, Matter, Divison of Matter", "Symbols of Elements,Atomic number & Mass number", "Electronic Configuration, Valencies & Radicals", "Valency & Formulae of compounds", "Atomic weight, Molecular Weight", "Percentage Composition, Molecularn & Formula", "Equivalent Weights", "Law of Combinations", "Stoichiometry & Mole Concept", "Concentration of Solutions", "Balancing of Chemical Equation", "Limiting reagent", "Volumentric Analysis", "Signidficant Figures", "Uncertainity in measurments"],
        "Structure of Atom": ["Fundamental Particles : Electron, Nuetron & Proton", "Atomic & Mass number , Isptopes , Isobars, Isotones ,Isotopic number, Iso diaphers & Isosters", "Discovery of Fundamental Particles : Cathode & Anode Ray Experiment", "Thomson's e/m experiment", "Millikan's Oil Drop Experiment", "J.J Thomson's Plum Pudding Model", "Rutherford Gold Foil Experiment", "Electromagnetic radiation , Sources of EMR, Wave theory & Characteristics", "Black body radiation", "Photo Electric Effect", "Planck's Quatum Theory", "Spectra & Hydrogen Spectrum", "Neil Bohr's Atomic Model", "de- Broglies's theory", "Heisenberg's Uncertainity Principle", "Wave mechanical model of atom : Schroedinger wave equation, Eigen values & functions", "Atomic orbitals , Probability curves & Shapes of orbitals", "Quantum numbers", "Electronic configuration rules", "stability of atoms and Magnetic moment of ions"]
      },
      "States of Matter": {
        "Gaseous State of Matter": ["Intramolecular forces, Intermolecular Forces vs Thermal Interactions", "Measurable properties of gases", "Gas laws", "Combined gas equation", "Grahams law of diffusion", "Dalton's law of partial pressure", "Kinetic molecular theory of gases", "Deductions of gas laws from kinetic gas equation", "Kinetic energy & Distribution of molecular velocities", "Non ideal behaviour of gases", "deviations from ideal gas equation", "compressibility factor", "Vander waals equation", "Liquifaction of gases and critical constants"],
        "Liquid State of Matter": ["Vapour pressure", "Surface tension", "Viscosity"]
      },
      "Fundamentals of Chemical Reactions": {
        "Thermodynamics": ["Thermodynamics terms", "Work,Heat & Internal Energy", "1st Law of Thermodynamics", "Enthalpy", "Measurement of U and H", "Bomb Calorimeter", "Heat Capacity,Specific Heat, Cp & CV", "Types of Enthalony changes", "Hess law & its applications", "Spontaneity & Entropy", "second law of Thermodynamics", "Change in Entropy in different conditions and Absolute Entropy", "3rd Law, Numericals", "Gibbs energy function", "Standard free energy change"],
        "Physical & Chemical Equilibrium": ["Introduction to Equilibrium", "Equilibrium in physical process", "Law of Mass action & Equibrium constant", "Kp & Kc relation, Units of Kp & Kc, Reaction quotient", "Factors influencing equilibrium, Le Chatlier's Principle & its Applications"],
        "Ionic Equilibrium": ["Arrhenius concept of acids and bases", "Lowry-Bronsted theory", "Lewis Theory", "Ionization of Acids and Bases", "Ionic product of Water & pH", "Ionization constants of weakacids & weak bases", "Relation between Ka & Kb", "Di and poly basic acids", "Di and poly acidic bases", "factors affecting acidic strength", "Buffer Solutions & Buffer capacity", "Salt Hydrolysis", "Solubility product", "Common ion effect and applications in qualitative analysis"]
      }
    },
    "Inorganic Chemistry": {
      "Periodic Table": {
        "Classification of elements and Periodicity in properties": ["Dobereiner's triads", "Newland's Law of Octaves", "Mendeleev's Periodic table", "Moseley's Periodic Law", "Modern Periodic Table", "Electronic configuration in periods and groups & Nomenclature of elements with Z > 100", "Classification of elements into Blocks , Classification of elements into Types", "PERIODIC PROPERTIES : Atomic radius and its types,Variation of Atomic radius in groups and periods", "PERIODIC PROPERTIES :Screening constant and Effective nuclear charge & Variation of Atomic radius"],
        "Hydrogen and its compounds": ["Position of Hydrogen in periodic table & Isotopes of Hydrogen", "Preparation & properties of Dihydrogen", "Hydrides and its classification", "Water : Physical & Chemical Properties", "Structure of Ice & Hard and soft water & Hardness types", "Heavy Water", "Hydrogen Peroxide", "Hydrogen as fuel"],
        "Group 1 : ALKALI METALS": ["Introduction to S-Block & General Characteristics", "Physical Properties of Alkali Metals", "Chemical Properties of Alkali Metals", "Anamolous behaviour of Lithium", "Diagonal relationship of Li with Mg", "Compounds of Sodium", "Biological Importance of Na & K"],
        "Group 2 : Alkaline earth elements": ["General Characteristics", "Physical Properties", "Chemical Properties", "Anamolous behaviour of Beryllium", "Diagonal relationship of Be with Al", "Compounds of Calcium", "Biological Importance of Mg & Ca"],
        "Group 13 : BORON FAMILY": ["Introduction to P-Block & General properties of Group 13", "Physical Properties", "Chemical Properties", "Anamolous behavior of Boron", "Compounds of Boron : Borax, Orthoboric acid", "Compounds of Boron : Diborane", "Compounds of Aluminium : Alum & Uses of Boron and Aluminium"],
        "Group 14 Elements : CARBON FAMILY": ["General Properties", "Physical Properties", "Chemical Properties", "Anamolous behaviour of Carbon", "Allotropes of Carbon", "Compounds of Carbon & Silicon"]
      },
      "Foundational Chemistry": {
        "Chemical Bonding": ["Kossel-Lewis approach & Ionic Bond", "Covalent Bond & Octet Rule", "Formal Charge & Limitations of Octet rule", "General Properties of Ionic & Covalent Compounds & Fajan's Rule", "Bond parameters", "Dipole Moment", "VSEPR Theory & Geometries of Molecules", "Valence Bond Theory", "Orbital Overlap concept & types", "Hybridization & Types of Hybridization", "Molecular Orbital Theory & Rules", "MO configuration & bond parameters of Homonuclear diatomic molecules", "Hydrogen Bonding & Metallic bonding"],
        "Redox Reactions": ["Classical view & Oxidation number concept", "Rules for calculating Oxidation number & Stock notation", "Oxidizing & Reducing agents", "Types of Redox reactions", "Balancing of Redox reactions", "Redox reactions as titration & Electrode potentials"]
      }
    },
    "Organic Chemistry": {
      "Foundational Organic Chemistry": {
        "Nomenclature of Organic Compounds": ["Introduction to Organic chemistry & Classification", "IUPAC Nomenclature Rules", "Nomenclature of Multi functional groups and Aromatic Compounds"],
        "Isomerism": ["Introduction and Classification of Isomerism", "Structural Isomerism & Stereo Isomerism"],
        "General Organic Chemistry": ["Fission of covalent bond", "Nucleophiles & Electrophiles", "Inductive Effect & Electromeric Effect", "Resonance Effect & Mesomeric Effect", "Hyperconjugation", "Aromaticity"],
        "Organic Reaction Mechanisms": ["Types of Organic Reactions", "Substitution, Addition, Elimination, and Rearrangement reactions"]
      },
      "Analytical Organic Chemistry": {
        "Purification,Qualitative,Quantitative of Organic Compounds": ["Purification Methods", "Qualitative Analysis", "Quantitative Analysis & Empirical/Molecular Formula calculation"]
      },
      "Organic Chemistry Including Functional Groups": {
        "Alkanes": ["Introduction & Nomenclature", "Methods of Preparation", "Physical & Chemical Properties", "Conformations of Alkanes"],
        "Alkenes & Alkadienes": ["Introduction, Nomenclature & Isomerism", "Methods of Preparation", "Physical Properties", "Chemical Properties & Markovnikov/Anti-Markovnikov rule", "Ozonolysis & Polymerization"],
        "Alkynes": ["Introduction, Nomenclature & Isomerism", "Methods of Preparation", "Physical Properties & Acidic nature of Alkynes", "Chemical Properties"]
      },
      "Future Relevant Topics": {
        "Environmental Chemistry": ["Air Pollution & Global Warming", "Water Pollution", "Soil Pollution & Green Chemistry"]
      }
    }
  }
};

const chemistryClass12Data = {
  sub_subjects: ["Physical Chemistry", "Inorganic Chemistry", "Organic Chemistry"],
  units: {
    "Physical Chemistry": {
      "States of Matter": {
        "Solid State": ["Introduction to Solids", "Classification & types of crystal systems", "Space lattice and unit cell", "Bravais lattices", "Close packing and voids", "Packing efficiency", "Calculations related to unit cell dimensions", "Limiting radius ratio", "Crystal defects", "Electrical & magnetic properties of solids"]
      },
      "Material Synthesis": {
        "Solutions": ["Types of Solutions & expressing concentration", "Solubility of Solids and Gases in Liquids & Henry's Law", "Vapour pressure of liquid solutions: Raoult's law", "Ideal & Non-ideal solutions", "Colligative properties : Relative lowering in Vapour pressure", "Colligative properties : Elevation in boiling point", "Colligative properties : Depression in freezing point", "Colligative properties : Osmosis & Osmotic pressure", "Abnormal molecular mass & Van't Hoff factor"],
        "Surface Chemistry": ["Introduction to Adsorption vs Absorption", "Types of Adsorption & Applications", "Adsorption isotherms", "Catalysis & Enzyme catalysis", "Colloids classifications & preparation", "Properties of colloids, Emulsions & Applications"]
      },
      "Energy Related Tech": {
        "Electrochemistry": ["Introduction to Electrolytic Conductance", "Variation in conductivity with concentration", "Kohlrausch law", "Electrolysis & Faraday's laws", "Galvanic cells & Electrode potentials", "SHE, Nernst equation & Applications", "Corrosion and passivity"]
      },
      "Fundamentals of Chemical Reactions": {
        "Chemical Kinetics": ["Introduction & Reaction rate types", "Factors affecting rate of reactions", "Theory of reaction rates: Arrhenius & Collision theory", "Rate law, Order & Molecularity of reaction", "Integrated rate equations & Half life", "Pseudo 1st order reactions & Methods of calculating rate constants"]
      }
    },
    "Inorganic Chemistry": {
      "Periodic Table": {
        "Group 15 elements : Nitrogen Family": ["General, Physical & Chemical Properties", "Dinitrogen & Ammonia preparation", "Nitric acid & Phosphorus Oxyacids", "PCl3 and PCl5 compounds"],
        "Group 16 elements : Oxygen Family": ["General, Physical & Chemical Properties", "Reactivity of Chalcogens & Dioxygen", "Simple oxides, Ozone & Sulphur Allotropes", "Sulphur dioxide, trioxide & Sulphuric Acid", "Oxyacids of Sulphur"],
        "Group 17 elements : Halogen Family": ["Occurrence, General, Physical & Chemical Properties", "Chlorine, HCl & Oxyacids of Chlorine", "Inter Halogen compounds"],
        "Group 18 : Noble gases": ["General, Physical & Chemical Properties", "Xenon compounds & Uses of noble gases"],
        "d & f block elements": ["Position in periodic table & configuration", "General Physical Properties & Atomic Radius trends", "Ionisation Potential, Oxidation states & Potentials", "Magnetic, Colour properties & Complexes formation", "Catalytic properties & interstitial compounds", "Oxides, Potassium dichromate & Permanganate", "Lanthanides & Actinoids characteristics & Sizes"]
      },
      "Material Synthesis": {
        "Coordination Compounds": ["Introduction, Werner's theory & Nomenclature", "Isomerism in Coordination Compounds", "Valence Bond Theory (VBT)", "Crystal Field Theory (CFT)", "Stability & Importance of Coordination Compounds"]
      }
    },
    "Organic Chemistry": {
      "Organometallic Compounds": {
        "Grignard Reagent": ["Preparation of Grignard Reagent", "Chemical Reactions and Applications"],
        "Other Organometallic Compounds": ["Organolithium and Organozinc compounds"]
      },
      "Oxidation & Reduction Series": {
        "Reduction Series": ["Selective reductions using LiAlH4, NaBH4, H2/Pd"],
        "Oxidation Series": ["Oxidations using KMnO4, K2Cr2O7, PCC, Jones reagent"]
      },
      "Organic Chemistry Including Functional Groups": {
        "Haloalkanes & Haloarenes": ["Nomenclature and Nature of C-X bond", "Methods of Preparation", "Physical Properties", "Chemical Properties & SN1/SN2 mechanisms", "Polyhalogen compounds"],
        "Alcohols, Phenols & Ethers": ["Nomenclature and Preparation", "Physical and Chemical Properties", "Mechanism of Dehydration of Alcohols", "Electrophilic aromatic substitution in Phenols", "Ethers preparation and properties"],
        "Aldehydes & Ketones": ["Nomenclature and Structure of Carbonyl group", "Methods of Preparation", "Physical and Chemical Properties", "Mechanism of Nucleophilic Addition", "Alpha hydrogen reactivity & Aldol/Cannizzaro reactions"],
        "Carboxylic Acids & Their Derrivatives": ["Nomenclature and Acidic nature", "Methods of Preparation", "Physical and Chemical Properties"],
        "Nitrogen Containing Compounds": ["Amines Nomenclature, Structure & Classification", "Methods of Preparation & Physical/Chemical Properties", "Basic character of Amines", "Cyanides, Isocyanides & Diazonium salts"]
      },
      "Material Synthesis": {
        "Polymers": ["Classification of polymers & Polymerization types", "Copolymerization & Important addition/condensation polymers", "Biodegradable polymers"],
        "Biomolecules": ["Carbohydrates classification & Glucose structure", "Proteins, Amino Acids, Peptide bonds & Denaturation", "Nucleic Acids: DNA and RNA & Vitamins/Enzymes"],
        "Chemistry In Everyday Life": ["Chemicals in medicines, food preservation & Cleansing agents"]
      }
    }
  }
};

const matchSubSubjectToUnitKey = (subSub: string, unitKey: string) => {
  const normSubSub = subSub.toLowerCase().replace(/[^a-z0-9]/g, '');
  const normUnitKey = unitKey.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (normSubSub === 'elctrostatics' && normUnitKey === 'electrostatics') return true;
  return normSubSub === normUnitKey;
};

const cleanLatexString = (str: string) => {
  if (!str) return '';
  let cleaned = String(str);

  // 1. Fix the raw degree symbol for standard potential
  cleaned = cleaned.replace(/E°/g, 'E^\\circ');

  // 2. Wrap cell potentials in dollar signs if not already wrapped
  cleaned = cleaned.replace(/(?<!\$)E\(\\text\{cell\}\)(?!\$)/g, '$E(\\text{cell})$');
  cleaned = cleaned.replace(/(?<!\$)E\^\\circ_\{\\text\{cell\}\}(?!\$)/g, '$E^\\circ_{\\text{cell}}$');

  // 3. Catch the large Nernst fraction block (\frac{RT}{nF} ... \right))
  cleaned = cleaned.replace(/(?<!\$)\\frac\{RT\}\{nF\}.*?\\right\)(?!\$)/g, match => `$${match}$`);

  // 4. Handle isolated \frac macros that lack dollar signs
  cleaned = cleaned.replace(/(?<!\$)\\frac\{([^}]+)\}\{([^}]+)\}(?!\$)/g, '$\\frac{$1}{$2}$');

  // 5. Normalize all escaped parentheses to standard dollar signs
  cleaned = cleaned.replace(/\\\\\(|\\\\\)/g, '$').replace(/\\\(|\\\)/g, '$');

  // 6. Remove UI-breaking newlines and blanks
  cleaned = cleaned.replace(/______/g, '________');
  return cleaned.replace(/\\n/g, ' ').trim();
};


const getFilterVal = (selected: string, custom: string) => {
  return selected === 'Other' ? custom.trim() : selected;
};

export default function HawcAcademicRepository() {
  const [activeView, setActiveView] = useState('upload');
  
  // 7 Filter Dropdowns state
  const [medium, setMedium] = useState('');
  const [streamSelection, setStreamSelection] = useState('');
  const [studentClass, setStudentClass] = useState('');
  const [subjectName, setSubjectName] = useState('');
  const [subSubject, setSubSubject] = useState('');
  const [unitName, setUnitName] = useState('');
  const [chapterName, setChapterName] = useState('');
  const [topic, setTopic] = useState('');

  // Custom text input fallback states for "Other" selections
  const [customMedium, setCustomMedium] = useState('');
  const [customStream, setCustomStream] = useState('');
  const [customClass, setCustomClass] = useState('');
  const [customSubject, setCustomSubject] = useState('');
  const [customSubSubject, setCustomSubSubject] = useState('');
  const [customUnit, setCustomUnit] = useState('');
  const [customChapter, setCustomChapter] = useState('');
  const [customTopic, setCustomTopic] = useState('');

  // Profile Dropdown
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // PDF Upload States
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [startPage, setStartPage] = useState<number>(1);
  const [endPage, setEndPage] = useState<number>(1);
  const [isUploading, setIsUploading] = useState(false);

  // Question Limits
  const [mcqLimit, setMcqLimit] = useState<number>(3);
  const [fibLimit, setFibLimit] = useState<number>(2);
  const [tfLimit, setTfLimit] = useState<number>(2);

  // Advanced Upload & Polling
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'processing' | 'success' | 'error'>('idle');
  const [taskId, setTaskId] = useState<string | null>(null);
  const [mathTaskId, setMathTaskId] = useState<string | null>(null);
  const [batchDownloads, setBatchDownloads] = useState<{json?: string, docx?: string, csv?: string} | null>(null);

  // Single Question review wizard states
  const [generatedQuestions, setGeneratedQuestions] = useState<any[]>([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState<number>(0);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState<boolean>(false);
  const [modalStream, setModalStream] = useState<string[]>([]);
  const [isStreamDropdownOpen, setIsStreamDropdownOpen] = useState<boolean>(false);
  const [modalTopic, setModalTopic] = useState<string>('');
  const [modalCustomTopic, setModalCustomTopic] = useState<string>('');
  const [modalDifficulty, setModalDifficulty] = useState<string>('');

  // Database Vault questions fetched from port 8015
  const [vaultQuestions, setVaultQuestions] = useState<any[]>([]);
  const [expandedRows, setExpandedRows] = useState<any[]>([]);
  const [expandedBatches, setExpandedBatches] = useState<any[]>([]);

  const toggleBatch = (batchId: any) => {
    if (expandedBatches.includes(batchId)) {
      setExpandedBatches(expandedBatches.filter(id => id !== batchId));
    } else {
      setExpandedBatches([...expandedBatches, batchId]);
    }
  };
  
  const [isVaultQuestionsLoading, setIsVaultQuestionsLoading] = useState<boolean>(false);
  
  // Extract Vault states
  const [extractRecords, setExtractRecords] = useState<any[]>([]);
  const [extractApiOffset, setExtractApiOffset] = useState<number>(0);
  const [hasMoreExtractRecords, setHasMoreExtractRecords] = useState<boolean>(true);
  const [isExtractLoading, setIsExtractLoading] = useState<boolean>(false);
  const [expandedExtractTaskId, setExpandedExtractTaskId] = useState<string | null>(null);

  // Load vault questions from port 8015 when activeTab is 'vault'
  const [vaultRefreshCount, setVaultRefreshCount] = useState<number>(0);

  // PDF to Docs (Math Engine) States
  const [mathFile, setMathFile] = useState<File | null>(null);
  const [mathStatus, setMathStatus] = useState<string>('idle');
  const [mathPreviewUrl, setMathPreviewUrl] = useState<string | null>(null);

  const toggleRow = (id: any) => {
    setExpandedRows(prev =>
      prev.includes(id) ? prev.filter(rowId => rowId !== id) : [...prev, id]
    );
  };

  const handleDeleteVaultEntry = async (questionId: number) => {
    if (window.confirm("Are you completely sure you want to permanently delete this question from the database vault?")) {
      try {
        await deleteQuestion(questionId);
        setVaultQuestions(prevQuestions => prevQuestions.filter(q => q.id !== questionId));
      } catch (error) {
        console.error("Database deletion operation failed:", error);
        alert("Could not process record deletion. Please verify that your local backend service is active.");
      }
    }
  };

  const handleEditSubmit = async (updatedQ: any) => {
    setIsPatching(true);
    const toastId = toast.loading("Saving edits...");
    try {
      const payload = {
        question: updatedQ.question_text || updatedQ.question,
        answer: updatedQ.correct_answer || updatedQ.answer,
        options: updatedQ.options,
        stream_selection: updatedQ.stream_selection,
        topic_selection: updatedQ.topic_selection,
        difficulty: updatedQ.difficulty,
        explanation: updatedQ.explanation
      };
      
      const res = await patchQuestion(updatedQ.task_id, updatedQ.id, payload);
      
      if (!res.ok) throw new Error("Failed to patch question");
      
      setVaultQuestions(prev => prev.map(q => q.id === updatedQ.id ? { ...q, ...payload, question_text: payload.question, correct_answer: payload.answer } : q));
      toast.success("Question updated successfully!", { id: toastId });
      setIsEditModalOpen(false);
      setEditingQuestion(null);
    } catch (err: any) {
      toast.error(err.message || "Failed to edit question", { id: toastId });
    } finally {
      setIsPatching(false);
    }
  };

  // Sidebar States
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [adminExplanation, setAdminExplanation] = useState<string>('');

  useEffect(() => {
    if (generatedQuestions && generatedQuestions[currentQuestionIdx]) {
      const q = generatedQuestions[currentQuestionIdx];
      const ans = q.correct_answer || q.answer || (q.is_true !== undefined ? (q.is_true ? 'TRUE' : 'FALSE') : '');
      setSelectedAnswer(ans);
      setAdminExplanation(q.explanation || '');
    } else {
      setSelectedAnswer('');
      setAdminExplanation('');
    }
  }, [currentQuestionIdx, generatedQuestions]);

  // Polling Hook for Task Processing
  useTaskPolling({
    taskId,
    status: uploadStatus,
    endpoint: taskId ? `${CONFIG.API_BASE_URL}/api/task/${taskId}/status` : null,
    onSuccess: async (data, clearThisInterval) => {
      setUploadStatus('success');
      toast.success("Content & questions processed successfully!");
      clearThisInterval();
      setTaskId(null);
      setIsUploading(false);
      console.log("LIVE AI PAYLOAD:", data);
      setBatchDownloads(data.result?.downloads || data.downloads || null);
      const extractedQuestions = data.result?.questions || data.questions || data;
      if (Array.isArray(extractedQuestions)) {
        setGeneratedQuestions(extractedQuestions);
        setCurrentQuestionIdx(0);
        setModalStream(streamSelection ? [streamSelection] : []);
        setIsStreamDropdownOpen(false);
        setModalTopic(topic || '');
        setModalCustomTopic(customTopic || '');
        setModalDifficulty('');
        setIsReviewModalOpen(true);
      } else {
        toast.error("Format of generated questions is invalid.");
      }
    },
    onError: (clearThisInterval) => {
      setUploadStatus('error');
      toast.error("Processing failed on the server.");
      clearThisInterval();
      setTaskId(null);
      setIsUploading(false);
    },
    onCatch: (e, clearThisInterval) => {
      console.error('Polling error:', e);
      toast.error("Failed to fetch task status.");
      setUploadStatus('error');
      clearThisInterval();
      setTaskId(null);
      setIsUploading(false);
    }
  });

  // Polling Hook for Math Extraction Task
  useTaskPolling({
    taskId: mathTaskId,
    status: mathStatus,
    endpoint: mathTaskId ? `${CONFIG.API_BASE_URL}/api/extract/task/${mathTaskId}/status` : null,
    onSuccess: async (data, clearThisInterval) => {
      setMathStatus('success');
      toast.success("PDF extracted successfully!");
      clearThisInterval();
      setMathTaskId(null);
      setMathFile(null);
      setMathPreviewUrl(null);
      
      const extractedQuestions = data.result?.questions || data.questions || data;
      if (Array.isArray(extractedQuestions)) {
        setGeneratedQuestions(extractedQuestions);
        setCurrentQuestionIdx(0);
        setModalStream(streamSelection ? [streamSelection] : []);
        setIsStreamDropdownOpen(false);
        setModalTopic(topic || '');
        setModalCustomTopic(customTopic || '');
        setModalDifficulty('');
        setIsReviewModalOpen(true);
      } else {
        toast.error("Format of extracted questions is invalid.");
      }
    },
    onError: (clearThisInterval) => {
      setMathStatus('error');
      toast.error("Extraction failed on the server.");
      clearThisInterval();
      setMathTaskId(null);
    }
  });

  // Local storage state
  const [hawcVault] = useState<VaultRecord[]>(() => {
    try {
      const stored = localStorage.getItem('hawc_vault');
      return stored ? JSON.parse(stored) : [];
    } catch (err) {
      console.error("Failed to parse hawc_vault from localStorage:", err);
      return [];
    }
  });

  // Sync state back to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('hawc_vault', JSON.stringify(hawcVault));
    } catch (err) {
      console.error("Failed to save hawc_vault to localStorage:", err);
    }
  }, [hawcVault]);

  // Content Vault states
  const [activeTab, setActiveTab] = useState<string>('upload'); // 'upload' | 'vault' | 'extractVault'
  const [offset, setOffset] = useState<number>(0);
  const [apiOffset, setApiOffset] = useState<number>(0);
  const [hasMoreApiRecords, setHasMoreApiRecords] = useState<boolean>(true);

  // Load vault questions when activeTab is 'vault'
  useEffect(() => {
    if (activeTab === 'vault') {
      const fetchVaultQuestions = async () => {
        setIsVaultQuestionsLoading(true);
        try {
          const res = await getVaultQuestions(apiOffset);
          if (res.ok) {
            const data = await res.json();
            const batches = (data.records || []).map((record: any) => {
              let parsedQuestions = [];
              let parsed: any = {};
              try {
                if (record.data) {
                  parsed = JSON.parse(record.data);
                  parsedQuestions = parsed.questions || [];
                }
              } catch (e) {}

              const questions = parsedQuestions.map((q: any) => ({
                  id: q.id,
                  task_id: record.task_id,
                  question_text: q.question,
                  options: q.options,
                  correct_answer: q.answer,
                  explanation: q.explanation,
                  medium: parsed.medium,
                  class: parsed.student_class,
                  subject: parsed.subject_name,
                  sub_subject: parsed.sub_subject,
                  unit_name: parsed.unit_name,
                  chapter_name: parsed.chapter_name,
                  stream_selection: parsed.stream_selection || q.stream_selection,
                  topic_selection: parsed.topic_selection || q.topic_selection,
                  difficulty: q.difficulty || "3",
                  book_title: record.book_title
              }));

              return {
                 ...record,
                 questions
              };
            });
            if (batches.length < 50) setHasMoreApiRecords(false);
            else setHasMoreApiRecords(true);

            setVaultQuestions(prev => apiOffset === 0 ? batches : [...prev, ...batches]);
          } else {
            console.error("Failed to fetch vault questions");
          }
        } catch (err) {
          console.error("Error fetching vault questions:", err);
        } finally {
          setIsVaultQuestionsLoading(false);
        }
      };
      fetchVaultQuestions();
    }
  }, [activeTab, vaultRefreshCount, apiOffset]);

  // Load extract records when activeTab is 'extractVault'
  useEffect(() => {
    if (activeTab === 'extractVault') {
      const fetchExtractRecords = async () => {
        setIsExtractLoading(true);
        try {
          const res = await getExtractRecords(extractApiOffset);
          const data = await res.json();
          if (data.records && Array.isArray(data.records)) {
            if (extractApiOffset === 0) {
              setExtractRecords(data.records);
            } else {
              setExtractRecords(prev => {
                const existingIds = new Set(prev.map(r => r.id));
                const newRecords = data.records.filter((r: any) => !existingIds.has(r.id));
                return [...prev, ...newRecords];
              });
            }
            if (data.records.length < 10) {
              setHasMoreExtractRecords(false);
            } else {
              setHasMoreExtractRecords(true);
            }
          }
        } catch (error) {
          console.error("Failed to fetch extract records:", error);
          toast.error("Failed to load Extract Vault records.");
        } finally {
          setIsExtractLoading(false);
        }
      };
      fetchExtractRecords();
    }
  }, [activeTab, vaultRefreshCount, extractApiOffset]);



  // Advanced filters states for Database Vault
  const [vaultMedium, setVaultMedium] = useState('');
  const [vaultStream, setVaultStream] = useState('');
  const [vaultClass, setVaultClass] = useState('');
  const [vaultSubject, setVaultSubject] = useState('');
  const [vaultSubSubject, setVaultSubSubject] = useState('');
  const [vaultUnit, setVaultUnit] = useState('');
  const [vaultChapter, setVaultChapter] = useState('');
  const [vaultTopic, setVaultTopic] = useState('');
  const [vaultSubTopic, setVaultSubTopic] = useState('');
  const [vaultDifficulty, setVaultDifficulty] = useState('');
  const [isVaultFiltersExpanded, setIsVaultFiltersExpanded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<any>(null);
  const [isPatching, setIsPatching] = useState(false);

  const handleClearVaultFilters = () => {
    setVaultMedium('');
    setVaultStream('');
    setVaultClass('');
    setVaultSubject('');
    setVaultSubSubject('');
    setVaultUnit('');
    setVaultChapter('');
    setVaultTopic('');
    setVaultSubTopic('');
    setVaultDifficulty('');
    setOffset(0);
  };

  // Derived filtered & paginated states for Database Vault
  const filteredVaultQuestions = React.useMemo(() => {
    return vaultQuestions.map((batch: any) => {
      const filteredQs = (batch.questions || []).filter((q: any) => {
        if (vaultMedium && q.medium !== vaultMedium) return false;
        if (vaultStream && q.stream_selection !== vaultStream) return false;
        if (vaultClass && q.class !== vaultClass) return false;
        if (vaultSubject && q.subject !== vaultSubject) return false;
        if (vaultSubSubject && q.sub_subject !== vaultSubSubject) return false;
        if (vaultUnit && q.unit_name !== vaultUnit) return false;
        if (vaultChapter && q.chapter_name !== vaultChapter) return false;
        if (vaultTopic && q.topic_selection !== vaultTopic) return false;
        if (vaultDifficulty && q.difficulty !== vaultDifficulty) return false;
        return true;
      });
      return { ...batch, questions: filteredQs };
    }).filter((batch: any) => batch.questions.length > 0);
  }, [vaultQuestions, vaultMedium, vaultStream, vaultClass, vaultSubject, vaultSubSubject, vaultUnit, vaultChapter, vaultTopic, vaultDifficulty]);

  const vaultQuestionsSlice = React.useMemo(() => {
    return filteredVaultQuestions.slice(offset, offset + 10);
  }, [filteredVaultQuestions, offset]);

  useEffect(() => {
    nprogress.start();
    const timer = setTimeout(() => {
      nprogress.done();
    }, 1200);
    setActiveTab('upload');
    return () => clearTimeout(timer);
  }, [activeView]);

  // Active subject dataset based on stream, class, and subject choices
  const activeSubjectData = React.useMemo(() => {
    const isCBSEorNEET = !streamSelection || streamSelection === 'CBSE' || streamSelection === 'NEET';
    const isJEE = !streamSelection || streamSelection === 'JEE';

    if (subjectName === 'Biology' && isCBSEorNEET) {
      if (studentClass === 'Class 11') return biologyClass11Data;
      if (studentClass === 'Class 12') return biologyClass12Data;
    }

    if (subjectName === 'Physics' && (isCBSEorNEET || isJEE)) {
      if (studentClass === 'Class 11') return physicsClass11Data;
      if (studentClass === 'Class 12') return physicsClass12Data;
    }

    if (subjectName === 'Chemistry' && (isCBSEorNEET || isJEE)) {
      if (studentClass === 'Class 11') return chemistryClass11Data;
      if (studentClass === 'Class 12') return chemistryClass12Data;
    }

    return null;
  }, [streamSelection, studentClass, subjectName]);

  // Option lists dynamically derived from activeSubjectData
  const subSubjectOptions = React.useMemo(() => {
    if (activeSubjectData) {
      return activeSubjectData.sub_subjects;
    }
    return [];
  }, [activeSubjectData]);

  const unitOptions = React.useMemo(() => {
    if (activeSubjectData) {
      if (subjectName === 'Chemistry') {
        if (subSubject && (activeSubjectData.units as any)[subSubject]) {
          return Object.keys((activeSubjectData.units as any)[subSubject]);
        }
        const allUnits: string[] = [];
        Object.keys(activeSubjectData.units).forEach((subSubKey) => {
          const subSubUnits = (activeSubjectData.units as any)[subSubKey];
          if (subSubUnits) {
            allUnits.push(...Object.keys(subSubUnits));
          }
        });
        return Array.from(new Set(allUnits));
      } else {
        const allUnits = Object.keys((activeSubjectData as any).units);
        if (subSubject && subSubject !== 'Other') {
          const filtered = allUnits.filter(unit => matchSubSubjectToUnitKey(subSubject, unit));
          if (filtered.length > 0) return filtered;
        }
        return allUnits;
      }
    }
    return [];
  }, [activeSubjectData, subSubject, subjectName]);

  const chapterOptions = React.useMemo(() => {
    if (activeSubjectData) {
      if (subjectName === 'Chemistry') {
        if (subSubject && unitName && (activeSubjectData.units as any)[subSubject]) {
          const unitObj = (activeSubjectData.units as any)[subSubject][unitName];
          if (unitObj) {
            return Object.keys(unitObj);
          }
        }
        if (unitName) {
          for (const subSubKey of Object.keys(activeSubjectData.units)) {
            const unitObj = (activeSubjectData.units as any)[subSubKey][unitName];
            if (unitObj) {
              return Object.keys(unitObj);
            }
          }
        }
      } else {
        const data = activeSubjectData as any;
        const unit = data.units[unitName];
        if (unit) {
          return Object.keys(unit.chapters);
        }
      }
    }
    return [];
  }, [activeSubjectData, subSubject, unitName, subjectName]);

  const topicOptions = React.useMemo(() => {
    if (activeSubjectData) {
      if (subjectName === 'Chemistry') {
        if (subSubject && unitName && chapterName && (activeSubjectData.units as any)[subSubject]) {
          const unitObj = (activeSubjectData.units as any)[subSubject][unitName];
          if (unitObj && unitObj[chapterName]) {
            return unitObj[chapterName];
          }
        }
        if (unitName && chapterName) {
          for (const subSubKey of Object.keys(activeSubjectData.units)) {
            const unitObj = (activeSubjectData.units as any)[subSubKey][unitName];
            if (unitObj && unitObj[chapterName]) {
              return unitObj[chapterName];
            }
          }
        }
      } else {
        const data = activeSubjectData as any;
        const unit = data.units[unitName];
        if (unit) {
          const chapter = unit.chapters[chapterName];
          if (chapter) {
            return chapter;
          }
        }
      }
    }
    return [];
  }, [activeSubjectData, subSubject, unitName, chapterName, subjectName]);

  // Active vault subject dataset based on stream, class, and subject choices
  const activeVaultSubjectData = React.useMemo(() => {
    const isCBSEorNEET = vaultStream === 'CBSE' || vaultStream === 'NEET';
    const isJEE = vaultStream === 'JEE';

    if (vaultSubject === 'Biology' && isCBSEorNEET) {
      if (vaultClass === 'Class 11') return biologyClass11Data;
      if (vaultClass === 'Class 12') return biologyClass12Data;
    }

    if (vaultSubject === 'Physics' && (isCBSEorNEET || isJEE)) {
      if (vaultClass === 'Class 11') return physicsClass11Data;
      if (vaultClass === 'Class 12') return physicsClass12Data;
    }

    if (vaultSubject === 'Chemistry' && (isCBSEorNEET || isJEE)) {
      if (vaultClass === 'Class 11') return chemistryClass11Data;
      if (vaultClass === 'Class 12') return chemistryClass12Data;
    }

    return null;
  }, [vaultStream, vaultClass, vaultSubject]);

  // Database Vault filter option lists
  const vaultClassOptions = React.useMemo(() => {
    return ["Class 9", "Class 10", "Class 11", "Class 12"];
  }, []);

  const vaultSubjectOptions = React.useMemo(() => {
    return ["Maths", "Physics", "Chemistry", "Biology"];
  }, []);

  const vaultSubSubjectOptions = React.useMemo(() => {
    if (activeVaultSubjectData) {
      return activeVaultSubjectData.sub_subjects;
    }
    return [];
  }, [activeVaultSubjectData]);

  const vaultUnitOptions = React.useMemo(() => {
    if (activeVaultSubjectData) {
      if (vaultSubject === 'Chemistry') {
        if (vaultSubSubject && (activeVaultSubjectData.units as any)[vaultSubSubject]) {
          return Object.keys((activeVaultSubjectData.units as any)[vaultSubSubject]);
        }
        const allUnits: string[] = [];
        Object.keys(activeVaultSubjectData.units).forEach((subSubKey) => {
          const subSubUnits = (activeVaultSubjectData.units as any)[subSubKey];
          if (subSubUnits) {
            allUnits.push(...Object.keys(subSubUnits));
          }
        });
        return Array.from(new Set(allUnits));
      } else {
        const allUnits = Object.keys((activeVaultSubjectData as any).units);
        if (vaultSubSubject) {
          const filtered = allUnits.filter(unit => matchSubSubjectToUnitKey(vaultSubSubject, unit));
          if (filtered.length > 0) return filtered;
        }
        return allUnits;
      }
    }
    return [];
  }, [activeVaultSubjectData, vaultSubSubject, vaultSubject]);

  const vaultChapterOptions = React.useMemo(() => {
    if (activeVaultSubjectData) {
      if (vaultSubject === 'Chemistry') {
        if (vaultSubSubject && vaultUnit && (activeVaultSubjectData.units as any)[vaultSubSubject]) {
          const unitObj = (activeVaultSubjectData.units as any)[vaultSubSubject][vaultUnit];
          if (unitObj) {
            return Object.keys(unitObj);
          }
        }
        if (vaultUnit) {
          for (const subSubKey of Object.keys(activeVaultSubjectData.units)) {
            const unitObj = (activeVaultSubjectData.units as any)[subSubKey][vaultUnit];
            if (unitObj) {
              return Object.keys(unitObj);
            }
          }
        }
      } else {
        const data = activeVaultSubjectData as any;
        const unit = data.units[vaultUnit];
        if (unit) {
          return Object.keys(unit.chapters);
        }
      }
    }
    return [];
  }, [activeVaultSubjectData, vaultSubSubject, vaultUnit, vaultSubject]);

  const vaultTopicOptions = React.useMemo(() => {
    if (activeVaultSubjectData) {
      if (vaultSubject === 'Chemistry') {
        if (vaultSubSubject && vaultUnit && vaultChapter && (activeVaultSubjectData.units as any)[vaultSubSubject]) {
          const unitObj = (activeVaultSubjectData.units as any)[vaultSubSubject][vaultUnit];
          if (unitObj && unitObj[vaultChapter]) {
            return unitObj[vaultChapter];
          }
        }
        if (vaultUnit && vaultChapter) {
          for (const subSubKey of Object.keys(activeVaultSubjectData.units)) {
            const unitObj = (activeVaultSubjectData.units as any)[subSubKey][vaultUnit];
            if (unitObj && unitObj[vaultChapter]) {
              return unitObj[vaultChapter];
            }
          }
        }
      } else {
        const data = activeVaultSubjectData as any;
        const unit = data.units[vaultUnit];
        if (unit) {
          const chapter = unit.chapters[vaultChapter];
          if (chapter) {
            return chapter;
          }
        }
      }
    }
    return [];
  }, [activeVaultSubjectData, vaultSubSubject, vaultUnit, vaultChapter, vaultSubject]);



  // Downstream Reset Handlers
  const handleMediumChange = (val: string) => {
    setMedium(val);
    setCustomMedium('');
    setStreamSelection('');
    setCustomStream('');
    setStudentClass('');
    setCustomClass('');
    setSubjectName('');
    setCustomSubject('');
    setSubSubject('');
    setCustomSubSubject('');
    setUnitName('');
    setCustomUnit('');
    setChapterName('');
    setCustomChapter('');
    setTopic('');
    setCustomTopic('');
  };

  const handleClassChange = (val: string) => {
    setStudentClass(val);
    setCustomClass('');
    setSubjectName('');
    setCustomSubject('');
    setSubSubject('');
    setCustomSubSubject('');
    setUnitName('');
    setCustomUnit('');
    setChapterName('');
    setCustomChapter('');
    setTopic('');
    setCustomTopic('');
  };

  const handleSubjectChange = (val: string) => {
    setSubjectName(val);
    setCustomSubject('');
    setSubSubject('');
    setCustomSubSubject('');
    setUnitName('');
    setCustomUnit('');
    setChapterName('');
    setCustomChapter('');
    setTopic('');
    setCustomTopic('');
  };

  const handleSubSubjectChange = (val: string) => {
    setSubSubject(val);
    setCustomSubSubject('');
    setUnitName('');
    setCustomUnit('');
    setChapterName('');
    setCustomChapter('');
    setTopic('');
    setCustomTopic('');
  };

  const handleUnitChange = (val: string) => {
    setUnitName(val);
    setCustomUnit('');
    setChapterName('');
    setCustomChapter('');
    setTopic('');
    setCustomTopic('');
  };

  const handleChapterChange = (val: string) => {
    setChapterName(val);
    setCustomChapter('');
    setTopic('');
    setCustomTopic('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement> | React.DragEvent<HTMLDivElement>, file?: File) => {
    const selected = file || (e.target && 'files' in e.target ? (e.target as HTMLInputElement).files?.[0] : null);
    if (!selected) return;
    setSelectedFile(selected);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileChange(e, e.dataTransfer.files[0]);
    }
  };

  const handleRemoveFile = (e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    setSelectedFile(null);
    setStartPage(1);
    setEndPage(1);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error("Please select a file first.");
      return;
    }

    const finalMedium = getFilterVal(medium, customMedium);
    const finalStream = getFilterVal(streamSelection, customStream);
    const finalClass = getFilterVal(studentClass, customClass);
    const finalSubject = getFilterVal(subjectName, customSubject);
    const finalSubSubject = getFilterVal(subSubject, customSubSubject);
    const finalUnit = getFilterVal(unitName, customUnit);
    const finalChapter = getFilterVal(chapterName, customChapter);
    const finalTopic = getFilterVal(topic, customTopic);

    if (!finalMedium || !finalClass || !finalSubject || !finalSubSubject || !finalUnit || !finalChapter) {
      toast.error("Please fill out all mandatory fields before generating questions.");
      return;
    }

    setIsUploading(true);
    setUploadStatus('uploading');
    const loadingToastId = toast.loading("Uploading document...");
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('start_page', startPage.toString());
      formData.append('end_page', endPage.toString());
      formData.append('mcq_lmit', mcqLimit.toString()); // Note: exact spelling
      formData.append('fib_limit', fibLimit.toString());
      formData.append('tf_limit', tfLimit.toString());

      if (finalMedium) formData.append('medium', finalMedium);
      if (finalStream) formData.append('stream_selection', finalStream);
      if (finalClass) formData.append('student_class', finalClass);
      if (finalSubject) formData.append('subject_name', finalSubject);
      if (finalSubSubject) formData.append('sub_subject', finalSubSubject);
      if (finalUnit) formData.append('unit_name', finalUnit);
      if (finalChapter) formData.append('chapter_name', finalChapter);
      if (finalTopic) formData.append('topic_selection', finalTopic);

      const response = await uploadPdf(formData);

      if (response.ok) {
        const data = await response.json();
        const serverTaskId = data.task_id || data.taskId;

        if (serverTaskId) {
          toast.success("Upload successful! Processing started.", { id: loadingToastId });
          setTaskId(serverTaskId);
          setUploadStatus('processing');
        } else {
          toast.success("File uploaded successfully, but no task ID received.", { id: loadingToastId });
          setUploadStatus('success');
          setIsUploading(false);
          setSelectedFile(null);
        }
      } else {
        toast.error("Upload failed.", { id: loadingToastId });
        setUploadStatus('error');
        setIsUploading(false);
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("An error occurred during upload.", { id: loadingToastId });
      setUploadStatus('error');
      setIsUploading(false);
    }
  };

  const handleRemoveMathFile = () => {
    setMathFile(null);
    setMathStatus('idle');
    if (mathPreviewUrl) {
      URL.revokeObjectURL(mathPreviewUrl);
      setMathPreviewUrl(null);
    }
  };

  const handleMathFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type !== 'application/pdf') {
        toast.error("Only PDF files are accepted.");
        return;
      }
      setMathFile(file);
      setMathStatus('idle');
      const url = URL.createObjectURL(file);
      setMathPreviewUrl(url);
    }
  };

  const handleMathDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type !== 'application/pdf') {
        toast.error("Only PDF files are accepted.");
        return;
      }
      setMathFile(file);
      setMathStatus('idle');
      const url = URL.createObjectURL(file);
      setMathPreviewUrl(url);
    }
  };

  const triggerMathUpload = async () => {
    if (!mathFile) {
      toast.error("Please select a PDF file first.");
      return;
    }
    setMathStatus('processing');
    const loadingToastId = toast.loading("Extracting questions in background...");
    try {
      const formData = new FormData();
      formData.append('file', mathFile);
      if (medium) formData.append('medium', medium);
      if (studentClass) formData.append('class', studentClass);
      if (subjectName) formData.append('subject', subjectName);
      if (subSubject) formData.append('sub_subject', subSubject);
      if (unitName) formData.append('unit_name', unitName);
      if (chapterName) formData.append('chapter_name', chapterName);
      if (topic) formData.append('topic_selection', topic);

      const response = await uploadPdfMath(formData);
      if (response.ok) {
        const data = await response.json();
        const serverTaskId = data.task_id || data.taskId;

        if (serverTaskId) {
          toast.success("Extraction started! Processing in background...", { id: loadingToastId });
          setMathTaskId(serverTaskId);
        } else {
          toast.success("File uploaded successfully, but no task ID received.", { id: loadingToastId });
          setMathStatus('success');
          setMathFile(null);
          setMathPreviewUrl(null);
        }
      } else {
        toast.error("Failed to start extraction.", { id: loadingToastId });
        setMathStatus('error');
      }
    } catch (err) {
      console.error(err);
      toast.error("Error connecting to extraction service.", { id: loadingToastId });
      setMathStatus('error');
    }
  };



  const handleDiscardReview = () => {
    setGeneratedQuestions([]);
    setCurrentQuestionIdx(0);
    setIsReviewModalOpen(false);
    setUploadStatus('idle');
    setSelectedFile(null);
    setStartPage(1);
    setEndPage(1);
    setModalStream([]);
    setIsStreamDropdownOpen(false);
  };

  const handleSaveQuestionStep = async () => {
    const finalTopic = topicOptions.length > 0 
      ? (modalTopic === 'Other' ? (modalCustomTopic || '').trim() : modalTopic)
      : (modalTopic || '').trim();

    const currentQ = generatedQuestions[currentQuestionIdx];
    if (!currentQ) return;

    setIsSaving(true);
    const savingToastId = toast.loading(`Saving question ${currentQuestionIdx + 1} to database...`);
    try {
      const payload = {
        document_id: taskId || `doc_${Date.now()}`,
        question_text: currentQ.question || currentQ.question_with_blank || currentQ.statement || '',
        options: Array.isArray(currentQ.options) ? currentQ.options : [],
        correct_answer: selectedAnswer,
        explanation: adminExplanation,
        medium: getFilterVal(medium, customMedium) || '',
        class: getFilterVal(studentClass, customClass) || '',
        subject: getFilterVal(subjectName, customSubject) || '',
        sub_subject: getFilterVal(subSubject, customSubSubject) || '',
        unit_name: getFilterVal(unitName, customUnit) || '',
        chapter_name: getFilterVal(chapterName, customChapter) || '',
        stream_selection: modalStream.join(', '),
        topic_selection: finalTopic,
        difficulty: modalDifficulty
      };

      const res = await saveReviewedQuestion(payload);

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to save question to local database");
      }

      toast.success(`Question ${currentQuestionIdx + 1} saved successfully!`, { id: savingToastId });

      if (currentQuestionIdx === generatedQuestions.length - 1) {
        setIsReviewModalOpen(false);
        setGeneratedQuestions([]);
        setCurrentQuestionIdx(0);
        setUploadStatus('idle');
        setSelectedFile(null);
        setStartPage(1);
        setEndPage(1);
        setModalStream([]);
        setIsStreamDropdownOpen(false);
        toast.success("All questions successfully reviewed and saved to database!");
        setVaultQuestions([]);
        setActiveTab('vault');
        setOffset(0);
        setVaultRefreshCount(prev => prev + 1);
      } else {
        setCurrentQuestionIdx(prev => prev + 1);
        setModalDifficulty('');
      }
    } catch (error: any) {
      console.error("Save error:", error);
      toast.error(error.message || "An error occurred while saving.", { id: savingToastId });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDontSaveAndNext = () => {
    const isLastQuestion = currentQuestionIdx === generatedQuestions.length - 1;
    if (isLastQuestion) {
      setIsReviewModalOpen(false);
      alert("Reached the end of the list. Wizard closed.");
    } else {
      setCurrentQuestionIdx(prevIndex => prevIndex + 1);
    }
  };

  const [extractEditingQuestion, setExtractEditingQuestion] = useState<any>(null);
  const [isExtractEditModalOpen, setIsExtractEditModalOpen] = useState(false);
  const [extractEditingTaskShortId, setExtractEditingTaskShortId] = useState<string>('');



  const saveExtractQuestion = async (updatedQ: any) => {
    setIsPatching(true);
    try {
      const res = await patchExtractQuestion(
        extractEditingTaskShortId,
        updatedQ.id,
        updatedQ
      );
      if (res.ok) {
        toast.success('Question updated successfully!');
        setIsExtractEditModalOpen(false);
        setVaultRefreshCount(prev => prev + 1);
      } else {
        toast.error('Failed to update question');
      }
    } catch (e) {
      console.error(e);
      toast.error('Error updating question');
    } finally {
      setIsPatching(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 font-sans text-slate-900">
      <Toaster richColors position="bottom-right" />

      <Sidebar
        isSidebarOpen={isSidebarOpen}
        isMobileSidebarOpen={isMobileSidebarOpen}
        setIsMobileSidebarOpen={setIsMobileSidebarOpen}
        activeView={activeView}
        setActiveView={setActiveView}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        setVaultQuestions={setVaultQuestions}
        setVaultRefreshCount={setVaultRefreshCount}
        setExtractApiOffset={setExtractApiOffset}
      />

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <Header
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
          setIsMobileSidebarOpen={setIsMobileSidebarOpen}
          isProfileOpen={isProfileOpen}
          setIsProfileOpen={setIsProfileOpen}
        />

        <div className="flex-1 overflow-y-auto p-8">


          {activeView === 'upload' && (
            <>
              {activeTab === 'upload' && (
                <GenerateQuestionsTab
                  setActiveTab={setActiveTab}
                  setActiveView={setActiveView}
                  setVaultQuestions={setVaultQuestions}
                  setVaultRefreshCount={setVaultRefreshCount}
                  selectedFile={selectedFile}
                  startPage={startPage}
                  setStartPage={setStartPage}
                  endPage={endPage}
                  setEndPage={setEndPage}
                  mcqLimit={mcqLimit}
                  setMcqLimit={setMcqLimit}
                  fibLimit={fibLimit}
                  setFibLimit={setFibLimit}
                  tfLimit={tfLimit}
                  setTfLimit={setTfLimit}
                  isUploading={isUploading}
                  uploadStatus={uploadStatus}
                  handleFileChange={handleFileChange}
                  handleDrop={handleDrop}
                  handleRemoveFile={handleRemoveFile}
                  handleUpload={handleUpload}
                  
                  // Metadata Panel props
                  medium={medium}
                  handleMediumChange={handleMediumChange}
                  customMedium={customMedium}
                  setCustomMedium={setCustomMedium}
                  studentClass={studentClass}
                  handleClassChange={handleClassChange}
                  customClass={customClass}
                  setCustomClass={setCustomClass}
                  subjectName={subjectName}
                  handleSubjectChange={handleSubjectChange}
                  customSubject={customSubject}
                  setCustomSubject={setCustomSubject}
                  subSubject={subSubject}
                  handleSubSubjectChange={handleSubSubjectChange}
                  customSubSubject={customSubSubject}
                  setCustomSubSubject={setCustomSubSubject}
                  unitName={unitName}
                  handleUnitChange={handleUnitChange}
                  customUnit={customUnit}
                  setCustomUnit={setCustomUnit}
                  chapterName={chapterName}
                  handleChapterChange={handleChapterChange}
                  customChapter={customChapter}
                  setCustomChapter={setCustomChapter}
                  topic={topic}
                  setTopic={setTopic}
                  customTopic={customTopic}
                  setCustomTopic={setCustomTopic}
                  subSubjectOptions={subSubjectOptions}
                  unitOptions={unitOptions}
                  chapterOptions={chapterOptions}
                  topicOptions={topicOptions}
                />
              )}

              {activeTab === 'vault' && (
                <ContentVaultTab
                  isVaultQuestionsLoading={isVaultQuestionsLoading}
                  vaultQuestionsSlice={vaultQuestionsSlice}
                  expandedBatches={expandedBatches}
                  toggleBatch={toggleBatch}
                  expandedRows={expandedRows}
                  toggleRow={toggleRow}
                  setEditingQuestion={setEditingQuestion}
                  setIsEditModalOpen={setIsEditModalOpen}
                  handleDeleteVaultEntry={handleDeleteVaultEntry}
                  handleClearVaultFilters={handleClearVaultFilters}
                  setActiveTab={setActiveTab}
                  setOffset={setOffset}
                  offset={offset}
                  filteredVaultQuestions={filteredVaultQuestions}
                  setApiOffset={setApiOffset}
                  hasMoreApiRecords={hasMoreApiRecords}
                  vaultMedium={vaultMedium}
                  setVaultMedium={setVaultMedium}
                  vaultStream={vaultStream}
                  setVaultStream={setVaultStream}
                  vaultClass={vaultClass}
                  setVaultClass={setVaultClass}
                  vaultSubject={vaultSubject}
                  setVaultSubject={setVaultSubject}
                  vaultSubSubject={vaultSubSubject}
                  setVaultSubSubject={setVaultSubSubject}
                  vaultUnit={vaultUnit}
                  setVaultUnit={setVaultUnit}
                  vaultChapter={vaultChapter}
                  setVaultChapter={setVaultChapter}
                  vaultTopic={vaultTopic}
                  setVaultTopic={setVaultTopic}
                  vaultSubTopic={vaultSubTopic}
                  setVaultSubTopic={setVaultSubTopic}
                  vaultDifficulty={vaultDifficulty}
                  setVaultDifficulty={setVaultDifficulty}
                  isVaultFiltersExpanded={isVaultFiltersExpanded}
                  setIsVaultFiltersExpanded={setIsVaultFiltersExpanded}
                  vaultClassOptions={vaultClassOptions}
                  vaultSubjectOptions={vaultSubjectOptions}
                  vaultSubSubjectOptions={vaultSubSubjectOptions}
                  vaultUnitOptions={vaultUnitOptions}
                  vaultChapterOptions={vaultChapterOptions}
                  vaultTopicOptions={vaultTopicOptions}
                  cleanLatexString={cleanLatexString}
                  getFilterVal={getFilterVal}
                />
              )}

            </>
          )}

          {activeView === 'pdf-to-docs-math' && (
            <>
              {activeTab === 'upload' && (
                <PdfExtractorTab
                  mathStatus={mathStatus}
                  mathFile={mathFile}
                  mathPreviewUrl={mathPreviewUrl}
                  handleMathFileChange={handleMathFileChange}
                  handleMathDrop={handleMathDrop}
                  handleRemoveMathFile={handleRemoveMathFile}
                  triggerMathUpload={triggerMathUpload}
                  setActiveView={setActiveView}
                  setActiveTab={setActiveTab}
                  setExtractApiOffset={setExtractApiOffset}
                  setVaultRefreshCount={setVaultRefreshCount}
                  
                  // Metadata Panel Props
                  medium={medium}
                  handleMediumChange={handleMediumChange}
                  customMedium={customMedium}
                  setCustomMedium={setCustomMedium}
                  studentClass={studentClass}
                  handleClassChange={handleClassChange}
                  customClass={customClass}
                  setCustomClass={setCustomClass}
                  subjectName={subjectName}
                  handleSubjectChange={handleSubjectChange}
                  customSubject={customSubject}
                  setCustomSubject={setCustomSubject}
                  subSubject={subSubject}
                  handleSubSubjectChange={handleSubSubjectChange}
                  customSubSubject={customSubSubject}
                  setCustomSubSubject={setCustomSubSubject}
                  unitName={unitName}
                  handleUnitChange={handleUnitChange}
                  customUnit={customUnit}
                  setCustomUnit={setCustomUnit}
                  chapterName={chapterName}
                  handleChapterChange={handleChapterChange}
                  customChapter={customChapter}
                  setCustomChapter={setCustomChapter}
                  topic={topic}
                  setTopic={setTopic}
                  customTopic={customTopic}
                  setCustomTopic={setCustomTopic}
                  subSubjectOptions={subSubjectOptions}
                  unitOptions={unitOptions}
                  chapterOptions={chapterOptions}
                  topicOptions={topicOptions}
                />
              )}

              {activeTab === 'extractVault' && (
                <ExtractVaultTab
                  isExtractLoading={isExtractLoading}
                  extractRecords={extractRecords}
                  expandedExtractTaskId={expandedExtractTaskId}
                  setExpandedExtractTaskId={setExpandedExtractTaskId}
                  setExtractEditingQuestion={setExtractEditingQuestion}
                  setExtractEditingTaskShortId={setExtractEditingTaskShortId}
                  setIsExtractEditModalOpen={setIsExtractEditModalOpen}
                  hasMoreExtractRecords={hasMoreExtractRecords}
                  setExtractApiOffset={setExtractApiOffset}
                  setActiveTab={setActiveTab}
                  setActiveView={setActiveView}
                  cleanLatexString={cleanLatexString}
                />
              )}
            </>
          )}

          {activeView === 'manual-extraction' && (
            <ManualExtractionTab
              medium={medium}
              handleMediumChange={handleMediumChange}
              customMedium={customMedium}
              setCustomMedium={setCustomMedium}
              studentClass={studentClass}
              handleClassChange={handleClassChange}
              customClass={customClass}
              setCustomClass={setCustomClass}
              subjectName={subjectName}
              handleSubjectChange={handleSubjectChange}
              customSubject={customSubject}
              setCustomSubject={setCustomSubject}
              subSubject={subSubject}
              handleSubSubjectChange={handleSubSubjectChange}
              customSubSubject={customSubSubject}
              setCustomSubSubject={setCustomSubSubject}
              unitName={unitName}
              handleUnitChange={handleUnitChange}
              customUnit={customUnit}
              setCustomUnit={setCustomUnit}
              chapterName={chapterName}
              handleChapterChange={handleChapterChange}
              customChapter={customChapter}
              setCustomChapter={setCustomChapter}
              topic={topic}
              setTopic={setTopic}
              customTopic={customTopic}
              setCustomTopic={setCustomTopic}
              subSubjectOptions={subSubjectOptions}
              unitOptions={unitOptions}
              chapterOptions={chapterOptions}
              topicOptions={topicOptions}
              streamSelection={streamSelection}
              onGoToSnipVault={() => setActiveView('snip-vault')}
            />
          )}

          {activeView === 'snip-vault' && (
            <SnipVaultTab onBack={() => setActiveView('manual-extraction')} />
          )}
        </div>

        {/* Verification Wizard */}
        <QuestionVerificationWizard
          isReviewModalOpen={isReviewModalOpen}
          generatedQuestions={generatedQuestions}
          currentQuestionIdx={currentQuestionIdx}
          setCurrentQuestionIdx={setCurrentQuestionIdx}
          handleDiscardReview={handleDiscardReview}
          handleDontSaveAndNext={handleDontSaveAndNext}
          handleSaveQuestionStep={handleSaveQuestionStep}
          isSaving={isSaving}
          selectedAnswer={selectedAnswer}
          setSelectedAnswer={setSelectedAnswer}
          adminExplanation={adminExplanation}
          setAdminExplanation={setAdminExplanation}
          modalStream={modalStream}
          setModalStream={setModalStream}
          isStreamDropdownOpen={isStreamDropdownOpen}
          setIsStreamDropdownOpen={setIsStreamDropdownOpen}
          modalTopic={modalTopic}
          setModalTopic={setModalTopic}
          modalCustomTopic={modalCustomTopic}
          setModalCustomTopic={setModalCustomTopic}
          modalDifficulty={modalDifficulty}
          setModalDifficulty={setModalDifficulty}
          topicOptions={topicOptions}
          medium={medium}
          customMedium={customMedium}
          studentClass={studentClass}
          customClass={customClass}
          subjectName={subjectName}
          customSubject={customSubject}
          unitName={unitName}
          customUnit={customUnit}
          chapterName={chapterName}
          customChapter={customChapter}
          batchDownloads={batchDownloads}
          cleanLatexString={cleanLatexString}
          getFilterVal={getFilterVal}
        />

        {/* Database Vault Question Edit Modal */}
        <EditQuestionWizard
          isOpen={isEditModalOpen}
          onClose={() => { setIsEditModalOpen(false); setEditingQuestion(null); }}
          questionData={editingQuestion}
          onSave={handleEditSubmit}
          isSaving={isPatching}
          cleanLatexString={cleanLatexString}
          topicOptions={vaultTopicOptions}
        />

        {/* Extract Edit Modal */}
        <EditQuestionWizard
          isOpen={isExtractEditModalOpen}
          onClose={() => { setIsExtractEditModalOpen(false); setExtractEditingQuestion(null); }}
          questionData={extractEditingQuestion}
          onSave={saveExtractQuestion}
          isSaving={isPatching}
          cleanLatexString={cleanLatexString}
          topicOptions={topicOptions}
        />
      </main>
    </div>
  );
}
