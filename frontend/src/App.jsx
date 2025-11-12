import React, { Component } from 'react';
import axios from 'axios';
import './App.css';

// Configuración de la API de Ticketmaster
const API_KEY = '';
const BASE_URL = 'https://app.ticketmaster.com/discovery/v2';

class App extends Component {
  // Referencias para el formulario
  cajaKeyword = React.createRef()
  cajaCountry = React.createRef()
  cajaArtista = React.createRef()
  cajaVenue = React.createRef()
  cajaEventId = React.createRef()
  cajaGenero = React.createRef()
  cajaTipo = React.createRef()

  state = {
    eventos: [],
    venues: [],
    generos: [],
    loading: false,
    error: null,
    searchTerm: '',
    country: 'ES',
    eventoSeleccionado: null,
    venueSeleccionado: null,
    tipoVista: 'eventos', // 'eventos', 'artistas', 'venues', 'eventoById', 'generos', 'tipo'
    // Paginación
    paginaActual: 0,
    totalPaginas: 0,
    totalResultados: 0
  }

  // Cargar eventos populares al inicio
  componentDidMount = () => {
    this.buscarEventos('concierto');
  }

  // Buscar eventos
  buscarEventos = async (keyword = this.state.searchTerm, pagina = 0) => {
    if (!keyword.trim() && keyword !== '') return;
    
    this.setState({
      loading: true,
      error: null,
      eventoSeleccionado: null
    });

    try {
      const response = await axios.get(`${BASE_URL}/events.json`, {
        params: {
          apikey: API_KEY,
          keyword: keyword,
          countryCode: this.state.country,
          size: 20,
          page: pagina
        }
      });

      if (response.data._embedded && response.data._embedded.events) {
        console.log(response)
        this.setState({
          eventos: response.data._embedded.events,
          loading: false,
          paginaActual: response.data.page.number,
          totalPaginas: response.data.page.totalPages,
          totalResultados: response.data.page.totalElements
        });
      } else {
        this.setState({
          eventos: [],
          error: 'No se encontraron eventos',
          loading: false,
          paginaActual: 0,
          totalPaginas: 0,
          totalResultados: 0
        });
      }
    } catch (err) {
      this.setState({
        error: 'Error al buscar eventos: ' + err.message,
        eventos: [],
        loading: false
      });
    }
  }

  // Buscar eventos por artista (primero obtiene el ID del artista)
  buscarPorArtista = async (nombreArtista, pagina = 0) => {
    if (!nombreArtista.trim()) return;
    
    this.setState({
      loading: true,
      error: null,
      eventoSeleccionado: null
    });

    try {
      // Primero buscar el artista para obtener su ID
      const responseArtista = await axios.get(`${BASE_URL}/attractions.json`, {
        params: {
          apikey: API_KEY,
          keyword: nombreArtista,
          size: 1
        }
      });

      if (responseArtista.data._embedded && responseArtista.data._embedded.attractions) {
        const artistaId = responseArtista.data._embedded.attractions[0].id;
        const artistaNombre = responseArtista.data._embedded.attractions[0].name;
        
        // Ahora buscar eventos con el ID del artista
        const responseEventos = await axios.get(`${BASE_URL}/events.json`, {
          params: {
            apikey: API_KEY,
            attractionId: artistaId,
            countryCode: this.state.country,
            size: 20,
            page: pagina
          }
        });

        if (responseEventos.data._embedded && responseEventos.data._embedded.events) {
          this.setState({
            eventos: responseEventos.data._embedded.events,
            loading: false,
            error: null,
            searchTerm: `Eventos de ${artistaNombre}`,
            paginaActual: responseEventos.data.page.number,
            totalPaginas: responseEventos.data.page.totalPages,
            totalResultados: responseEventos.data.page.totalElements
          });
        } else {
          this.setState({
            eventos: [],
            error: `No se encontraron eventos para ${artistaNombre}`,
            loading: false,
            paginaActual: 0,
            totalPaginas: 0,
            totalResultados: 0
          });
        }
      } else {
        this.setState({
          eventos: [],
          error: 'No se encontró el artista',
          loading: false,
          paginaActual: 0,
          totalPaginas: 0,
          totalResultados: 0
        });
      }
    } catch (err) {
      this.setState({
        error: 'Error al buscar artista: ' + err.message,
        eventos: [],
        loading: false
      });
    }
  }

  // Buscar evento por ID
  buscarEventoPorId = async (eventId) => {
    if (!eventId.trim()) return;
    
    this.setState({
      loading: true,
      error: null,
      eventoSeleccionado: null
    });

    try {
      const response = await axios.get(`${BASE_URL}/events/${eventId}.json`, {
        params: {
          apikey: API_KEY
        }
      });

      this.setState({
        eventos: [response.data],
        loading: false,
        error: null
      });
    } catch (err) {
      this.setState({
        error: 'Error al buscar evento: ' + err.message,
        eventos: [],
        loading: false
      });
    }
  }

  // Buscar venues
  buscarVenues = async (keyword = '') => {
    this.setState({
      loading: true,
      error: null,
      venueSeleccionado: null
    });

    try {
      const response = await axios.get(`${BASE_URL}/venues.json`, {
        params: {
          apikey: API_KEY,
          keyword: keyword,
          countryCode: this.state.country,
          size: 20
        }
      });

      if (response.data._embedded && response.data._embedded.venues) {
        console.log(response)
        this.setState({
          venues: response.data._embedded.venues,
          loading: false
        });
      } else {
        this.setState({
          venues: [],
          error: 'No se encontraron venues',
          loading: false
        });
      }
    } catch (err) {
      this.setState({
        error: 'Error al buscar venues: ' + err.message,
        venues: [],
        loading: false
      });
    }
  }

  // Buscar eventos por tipo (classificationName)
  buscarPorTipo = async (tipo, pagina = 0) => {
    if (!tipo.trim()) return;
    
    this.setState({
      loading: true,
      error: null,
      eventoSeleccionado: null
    });

    try {
      // Obtener la fecha actual
      const fechaActual = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
      
      const response = await axios.get(`${BASE_URL}/events.json`, {
        params: {
          apikey: API_KEY,
          classificationName: tipo,
          countryCode: this.state.country,
          sort: 'date,asc',
          startDateTime: fechaActual,
          size: 20,
          page: pagina
        }
      });

      if (response.data._embedded && response.data._embedded.events) {
        this.setState({
          eventos: response.data._embedded.events,
          loading: false,
          error: null,
          searchTerm: `Eventos de ${tipo}`,
          paginaActual: response.data.page.number,
          totalPaginas: response.data.page.totalPages,
          totalResultados: response.data.page.totalElements
        });
      } else {
        this.setState({
          eventos: [],
          error: `No se encontraron eventos de tipo ${tipo}`,
          loading: false,
          paginaActual: 0,
          totalPaginas: 0,
          totalResultados: 0
        });
      }
    } catch (err) {
      this.setState({
        error: 'Error al buscar eventos por tipo: ' + err.message,
        eventos: [],
        loading: false
      });
    }
  }

  // Buscar eventos por género (usando classificationId)
  buscarPorGenero = async (nombreGenero, pagina = 0) => {
    if (!nombreGenero.trim()) return;
    
    this.setState({
      loading: true,
      error: null,
      eventoSeleccionado: null
    });

    try {
      // Paso 1: Buscar el ID del género
      const classificationsResponse = await axios.get(`${BASE_URL}/classifications.json`, {
        params: {
          apikey: API_KEY,
          size: 500
        }
      });

      let genreId = null;
      let genreName = null;

      // Buscar en todas las clasificaciones
      if (classificationsResponse.data._embedded && classificationsResponse.data._embedded.classifications) {
        for (const classification of classificationsResponse.data._embedded.classifications) {
          if (classification.segment && classification.segment._embedded && classification.segment._embedded.genres) {
            const foundGenre = classification.segment._embedded.genres.find(g => 
              g.name.toLowerCase() === nombreGenero.toLowerCase() || 
              g.name.toLowerCase().includes(nombreGenero.toLowerCase())
            );

            if (foundGenre) {
              genreId = foundGenre.id;
              genreName = foundGenre.name;
              break;
            }
          }
        }
      }

      if (!genreId) {
        this.setState({
          eventos: [],
          error: `No se encontró el género "${nombreGenero}"`,
          loading: false,
          paginaActual: 0,
          totalPaginas: 0,
          totalResultados: 0
        });
        return;
      }

      // Paso 2: Buscar eventos con el ID del género
      const fechaActual = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
      
      const eventosResponse = await axios.get(`${BASE_URL}/events.json`, {
        params: {
          apikey: API_KEY,
          classificationId: genreId,
          countryCode: this.state.country,
          sort: 'date,asc',
          startDateTime: fechaActual,
          size: 20,
          page: pagina
        }
      });

      if (eventosResponse.data._embedded && eventosResponse.data._embedded.events) {
        this.setState({
          eventos: eventosResponse.data._embedded.events,
          loading: false,
          error: null,
          searchTerm: `Eventos de ${genreName}`,
          paginaActual: eventosResponse.data.page.number,
          totalPaginas: eventosResponse.data.page.totalPages,
          totalResultados: eventosResponse.data.page.totalElements
        });
      } else {
        this.setState({
          eventos: [],
          error: `No se encontraron eventos de ${genreName}`,
          loading: false,
          paginaActual: 0,
          totalPaginas: 0,
          totalResultados: 0
        });
      }
    } catch (err) {
      this.setState({
        error: 'Error al buscar eventos por género: ' + err.message,
        eventos: [],
        loading: false
      });
    }
  }

  // Obtener todos los géneros disponibles
  obtenerGeneros = async () => {
    this.setState({
      loading: true,
      error: null
    });

    try {
      const response = await axios.get(`${BASE_URL}/classifications.json`, {
        params: {
          apikey: API_KEY,
          size: 500
        }
      });

      console.log(response)
      const genres = [];
      if (response.data._embedded && response.data._embedded.classifications) {
        response.data._embedded.classifications.forEach(classification => {
          if (classification.segment && classification.segment._embedded && classification.segment._embedded.genres) {
            classification.segment._embedded.genres.forEach(genre => {
              // Evitar duplicados
              if (!genres.find(g => g.id === genre.id)) {
                genres.push({
                  id: genre.id,
                  name: genre.name
                });
              }
            });
          }
        });
      }

      // Ordenar alfabéticamente
      genres.sort((a, b) => a.name.localeCompare(b.name));

      this.setState({
        generos: genres,
        loading: false
      });
    } catch (err) {
      this.setState({
        error: 'Error al obtener géneros: ' + err.message,
        generos: [],
        loading: false
      });
    }
  }

  // Métodos de paginación
  irAPagina = (numeroPagina) => {
    const { tipoVista, searchTerm } = this.state;
    
    if (tipoVista === 'eventos') {
      const keyword = this.cajaKeyword.current?.value || searchTerm;
      this.buscarEventos(keyword, numeroPagina);
    } else if (tipoVista === 'artistas') {
      const artista = this.cajaArtista.current?.value;
      if (artista) this.buscarPorArtista(artista, numeroPagina);
    } else if (tipoVista === 'generos') {
      const genero = this.cajaGenero.current?.value;
      if (genero) this.buscarPorGenero(genero, numeroPagina);
    } else if (tipoVista === 'tipo') {
      const tipo = this.cajaTipo.current?.value;
      if (tipo) this.buscarPorTipo(tipo, numeroPagina);
    }
    
    // Scroll al inicio
   // window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  paginaSiguiente = () => {
    if (this.state.paginaActual < this.state.totalPaginas - 1) {
      this.irAPagina(this.state.paginaActual + 1);
    }
  }

  paginaAnterior = () => {
    if (this.state.paginaActual > 0) {
      this.irAPagina(this.state.paginaActual - 1);
    }
  }

  // Manejar búsqueda
  handleSubmit = (e) => {
    e.preventDefault();
    const { tipoVista } = this.state;
    
    if (tipoVista === 'eventos') {
      let keyword = this.cajaKeyword.current.value;
      let country = this.cajaCountry.current.value;
      this.setState({
        searchTerm: keyword,
        country: country
      }, () => {
        this.buscarEventos(keyword);
      });
    } else if (tipoVista === 'artistas') {
      let artista = this.cajaArtista.current.value;
      let country = this.cajaCountry.current.value;
      this.setState({
        country: country
      }, () => {
        this.buscarPorArtista(artista);
      });
    } else if (tipoVista === 'venues') {
      let venue = this.cajaVenue.current.value;
      let country = this.cajaCountry.current.value;
      this.setState({
        country: country
      }, () => {
        this.buscarVenues(venue);
      });
    } else if (tipoVista === 'eventoById') {
      let eventId = this.cajaEventId.current.value;
      this.buscarEventoPorId(eventId);
    } else if (tipoVista === 'generos') {
      let genero = this.cajaGenero.current.value;
      let country = this.cajaCountry.current.value;
      this.setState({
        country: country
      }, () => {
        this.buscarPorGenero(genero);
      });
    } else if (tipoVista === 'tipo') {
      let tipo = this.cajaTipo.current.value;
      let country = this.cajaCountry.current.value;
      this.setState({
        country: country
      }, () => {
        this.buscarPorTipo(tipo);
      });
    }
  }

  // Cambiar tipo de vista
  cambiarVista = (tipo) => {
    this.setState({
      tipoVista: tipo,
      error: null,
      eventos: [],
      venues: [],
      generos: []
    });

    // Si cambia a la vista de géneros, cargar la lista
    if (tipo === 'generos') {
      this.obtenerGeneros();
    }
  }

  // Ver detalles de venue
  verDetallesVenue = (venue) => {
    this.setState({
      venueSeleccionado: venue
    });
  }

  cerrarDetallesVenue = () => {
    this.setState({
      venueSeleccionado: null
    });
  }

  // Ver detalles de un evento
  verDetalles = (evento) => {
    this.setState({
      eventoSeleccionado: evento
    });
  }

  cerrarDetalles = () => {
    this.setState({
      eventoSeleccionado: null
    });
  }

  // Búsqueda rápida
  busquedaRapida = (keyword) => {
    this.setState({
      searchTerm: keyword,
      tipoVista: 'eventos'
    }, () => {
      this.buscarEventos(keyword);
    });
  }

  render() {
    const { eventos, venues, generos, loading, error, searchTerm, country, eventoSeleccionado, venueSeleccionado, tipoVista, paginaActual, totalPaginas, totalResultados } = this.state;

    return (
      <div className="app">
      {/* Header */}
        <header className="header">
          <h1>🎫 Ticketmaster API</h1>
          <p>Ejemplo completo de integración con la API</p>
        </header>

        {/* Pestañas de navegación */}
        <div className="tabs-container">
          <button 
            className={tipoVista === 'eventos' ? 'tab active' : 'tab'}
            onClick={() => this.cambiarVista('eventos')}
          >
            🎪 Eventos
          </button>
          <button 
            className={tipoVista === 'artistas' ? 'tab active' : 'tab'}
            onClick={() => this.cambiarVista('artistas')}
          >
            🎤 Por Artista
          </button>
          <button 
            className={tipoVista === 'generos' ? 'tab active' : 'tab'}
            onClick={() => this.cambiarVista('generos')}
          >
            🎸 Por Género
          </button>
          <button 
            className={tipoVista === 'tipo' ? 'tab active' : 'tab'}
            onClick={() => this.cambiarVista('tipo')}
          >
            🎭 Por Tipo
          </button>
          <button 
            className={tipoVista === 'venues' ? 'tab active' : 'tab'}
            onClick={() => this.cambiarVista('venues')}
          >
            🏟️ Venues
          </button>
          <button 
            className={tipoVista === 'eventoById' ? 'tab active' : 'tab'}
            onClick={() => this.cambiarVista('eventoById')}
          >
            🔍 Por ID
          </button>
        </div>

        {/* Buscador para Eventos */}
        {tipoVista === 'eventos' && (
          <div className="search-container">
            <form onSubmit={this.handleSubmit} className="search-form">
              <input
                type="text"
                placeholder="Buscar eventos por palabra clave..."
                defaultValue={searchTerm}
                ref={this.cajaKeyword}
                className="search-input"
              />
              <input
                type="text"
                placeholder="País (ES, US, MX...)"
                defaultValue={country}
                ref={this.cajaCountry}
                className="country-input"
                maxLength="2"
              />
              <button type="submit" className="search-button">
                Buscar
              </button>
            </form>
          </div>
        )}

        {/* Buscador por Artista */}
        {tipoVista === 'artistas' && (
          <div className="search-container">
            <form onSubmit={this.handleSubmit} className="search-form">
              <input
                type="text"
                placeholder="Nombre del artista (ej: Coldplay, Taylor Swift...)"
                ref={this.cajaArtista}
                className="search-input"
              />
              <input
                type="text"
                placeholder="País (ES, US...)"
                defaultValue={country}
                ref={this.cajaCountry}
                className="country-input"
                maxLength="2"
              />
              <button type="submit" className="search-button">
                Buscar
              </button>
            </form>
            <div className="info-message">
              💡 Se buscará primero el artista por nombre y luego sus eventos usando attractionId
            </div>
          </div>
        )}

        {/* Buscador por Género */}
        {tipoVista === 'generos' && (
          <div className="search-container">
            <form onSubmit={this.handleSubmit} className="search-form">
              <input
                type="text"
                placeholder="Nombre del género (ej: Rock, Pop, Jazz, Metal...)"
                ref={this.cajaGenero}
                className="search-input"
              />
              <input
                type="text"
                placeholder="País (ES, US...)"
                defaultValue={country}
                ref={this.cajaCountry}
                className="country-input"
                maxLength="2"
              />
              <button type="submit" className="search-button">
                Buscar
              </button>
            </form>
            <div className="info-message">
              💡 Se buscará el género en classifications y luego eventos usando classificationId
            </div>

            {/* Lista de géneros disponibles */}
            {generos.length > 0 && (
              <div className="generos-list">
                <h3>Géneros disponibles (haz clic para buscar):</h3>
                <div className="generos-grid">
                  {generos.map((genero) => (
                    <button 
                      key={genero.id} 
                      className="genero-badge"
                      onClick={() => {
                        this.cajaGenero.current.value = genero.name;
                        this.buscarPorGenero(genero.name);
                      }}
                    >
                      {genero.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Buscador por Tipo */}
        {tipoVista === 'tipo' && (
          <div className="search-container">
            <form onSubmit={this.handleSubmit} className="search-form">
              <input
                type="text"
                placeholder="Tipo de evento (ej: Music, Sports, Arts, Theatre...)"
                ref={this.cajaTipo}
                className="search-input"
              />
              <input
                type="text"
                placeholder="País (ES, US...)"
                defaultValue={country}
                ref={this.cajaCountry}
                className="country-input"
                maxLength="2"
              />
              <button type="submit" className="search-button">
                Buscar
              </button>
            </form>
            <div className="info-message">
              💡 Usa classificationName para filtrar eventos por tipo
            </div>

            {/* Búsquedas rápidas por tipo */}
            <div className="quick-search">
              <button onClick={() => { this.cajaTipo.current.value = 'Music'; this.buscarPorTipo('Music'); }}>
                🎵 Music
              </button>
              <button onClick={() => { this.cajaTipo.current.value = 'Sports'; this.buscarPorTipo('Sports'); }}>
                ⚽ Sports
              </button>
              <button onClick={() => { this.cajaTipo.current.value = 'Arts & Theatre'; this.buscarPorTipo('Arts & Theatre'); }}>
                🎭 Arts & Theatre
              </button>
              <button onClick={() => { this.cajaTipo.current.value = 'Family'; this.buscarPorTipo('Family'); }}>
                👨‍👩‍👧 Family
              </button>
              <button onClick={() => { this.cajaTipo.current.value = 'Film'; this.buscarPorTipo('Film'); }}>
                🎬 Film
              </button>
              <button onClick={() => { this.cajaTipo.current.value = 'Miscellaneous'; this.buscarPorTipo('Miscellaneous'); }}>
                🎪 Miscellaneous
              </button>
            </div>
          </div>
        )}

        {/* Buscador de Venues */}
        {tipoVista === 'venues' && (
          <div className="search-container">
            <form onSubmit={this.handleSubmit} className="search-form">
              <input
                type="text"
                placeholder="Nombre del venue (ej: Bernabeu, Madison Square Garden...)"
                ref={this.cajaVenue}
                className="search-input"
              />
              <input
                type="text"
                placeholder="País (ES, US...)"
                defaultValue={country}
                ref={this.cajaCountry}
                className="country-input"
                maxLength="2"
              />
              <button type="submit" className="search-button">
                Buscar
              </button>
            </form>
            <div className="info-message">
              💡 Endpoint: /discovery/v2/venues
            </div>
          </div>
        )}

        {/* Buscador por ID de Evento */}
        {tipoVista === 'eventoById' && (
          <div className="search-container">
            <form onSubmit={this.handleSubmit} className="search-form">
              <input
                type="text"
                placeholder="ID del evento (ej: vvG1VZKS123456)"
                ref={this.cajaEventId}
                className="search-input"
              />
              <button type="submit" className="search-button">
                Buscar
              </button>
            </form>
            <div className="info-message">
              💡 Endpoint: /discovery/v2/events/{'{id}'}
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && <div className="loading">Cargando...</div>}

        {/* Error */}
        {error && <div className="error">{error}</div>}

        {/* Grid de eventos */}
        {tipoVista !== 'venues' && (
          <div className="eventos-grid">
            {eventos.map((evento) => (
              <div key={evento.id} className="evento-card" onClick={() => this.verDetalles(evento)}>
                <div className="evento-imagen">
                  <img
                    src={evento.images?.[0]?.url || 'https://via.placeholder.com/400x300?text=Sin+Imagen'}
                    alt={evento.name}
                  />
                  {evento.dates?.status?.code === 'onsale' && (
                    <span className="badge-disponible">Disponible</span>
                  )}
                </div>
                <div className="evento-info">
                  <h3>{evento.name}</h3>
                  <p className="evento-fecha">
                    📅 {new Date(evento.dates.start.localDate).toLocaleDateString('es-ES', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                    {evento.dates.start.localTime && (
                      <span> • ⏰ {evento.dates.start.localTime}</span>
                    )}
                  </p>
                  <p className="evento-lugar">
                    📍 {evento._embedded?.venues?.[0]?.name || 'Lugar por confirmar'}
                  </p>
                  <p className="evento-ciudad">
                    {evento._embedded?.venues?.[0]?.city?.name || 'Ciudad por confirmar'}
                  </p>
                  {evento.priceRanges && (
                    <p className="evento-precio">
                      💰 Desde {evento.priceRanges[0].min}€ - {evento.priceRanges[0].max}€
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Paginación */}
        {tipoVista !== 'venues' && eventos.length > 0 && totalPaginas > 1 && (
          <div className="pagination">
            <div className="pagination-info">
              Mostrando página {paginaActual + 1} de {totalPaginas} ({totalResultados} resultados totales)
            </div>
            <div className="pagination-controls">
              <button 
                onClick={this.paginaAnterior} 
                disabled={paginaActual === 0}
                className="pagination-btn"
              >
                ← Anterior
              </button>
              
              <div className="pagination-numbers">
                {/* Mostrar páginas cercanas */}
                {Array.from({ length: Math.min(5, totalPaginas) }, (_, i) => {
                  let pageNum;
                  if (totalPaginas <= 5) {
                    pageNum = i;
                  } else if (paginaActual < 3) {
                    pageNum = i;
                  } else if (paginaActual > totalPaginas - 4) {
                    pageNum = totalPaginas - 5 + i;
                  } else {
                    pageNum = paginaActual - 2 + i;
                  }
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => this.irAPagina(pageNum)}
                      className={paginaActual === pageNum ? 'pagination-number active' : 'pagination-number'}
                    >
                      {pageNum + 1}
                    </button>
                  );
                })}
              </div>
              
              <button 
                onClick={this.paginaSiguiente} 
                disabled={paginaActual >= totalPaginas - 1}
                className="pagination-btn"
              >
                Siguiente →
              </button>
            </div>
          </div>
        )}

        {/* Grid de venues */}
        {tipoVista === 'venues' && (
          <div className="eventos-grid">
            {venues.map((venue) => (
              <div key={venue.id} className="evento-card" onClick={() => this.verDetallesVenue(venue)}>
                <div className="evento-imagen">
                  <img
                    src={venue.images?.[0]?.url || 'https://via.placeholder.com/400x300?text=Venue'}
                    alt={venue.name}
                  />
                </div>
                <div className="evento-info">
                  <h3>{venue.name}</h3>
                  <p className="evento-lugar">
                    📍 {venue.address?.line1 || 'Dirección no disponible'}
                  </p>
                  <p className="evento-ciudad">
                    🏙️ {venue.city?.name || 'Ciudad no disponible'}
                  </p>
                  <p className="evento-ciudad">
                    🌍 {venue.country?.name || 'País no disponible'}
                  </p>
                  {venue.postalCode && (
                    <p className="evento-fecha">
                      📮 {venue.postalCode}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal de detalles de evento */}
        {eventoSeleccionado && (
          <div className="modal-overlay" onClick={this.cerrarDetalles}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={this.cerrarDetalles}>×</button>
              
              <div className="modal-imagen">
                <img
                  src={eventoSeleccionado.images?.[0]?.url || 'https://via.placeholder.com/800x400'}
                  alt={eventoSeleccionado.name}
                />
              </div>

              <div className="modal-info">
                <h2>{eventoSeleccionado.name}</h2>
                
                {eventoSeleccionado.info && (
                  <p className="modal-descripcion">{eventoSeleccionado.info}</p>
                )}

                <div className="modal-detalles">
                  <div className="detalle-item">
                    <strong>🆔 ID del Evento:</strong>
                    <span>{eventoSeleccionado.id}</span>
                  </div>

                  <div className="detalle-item">
                    <strong>📅 Fecha:</strong>
                    <span>
                      {new Date(eventoSeleccionado.dates.start.localDate).toLocaleDateString('es-ES', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </span>
                  </div>

                  {eventoSeleccionado.dates.start.localTime && (
                    <div className="detalle-item">
                      <strong>⏰ Hora:</strong>
                      <span>{eventoSeleccionado.dates.start.localTime}</span>
                    </div>
                  )}

                  <div className="detalle-item">
                    <strong>📍 Lugar:</strong>
                    <span>{eventoSeleccionado._embedded?.venues?.[0]?.name || 'Por confirmar'}</span>
                  </div>

                  <div className="detalle-item">
                    <strong>🏙️ Ciudad:</strong>
                    <span>
                      {eventoSeleccionado._embedded?.venues?.[0]?.city?.name || 'Por confirmar'}
                      {eventoSeleccionado._embedded?.venues?.[0]?.country?.name && 
                        `, ${eventoSeleccionado._embedded.venues[0].country.name}`
                      }
                    </span>
                  </div>

                  {eventoSeleccionado._embedded?.venues?.[0]?.address?.line1 && (
                    <div className="detalle-item">
                      <strong>📮 Dirección:</strong>
                      <span>{eventoSeleccionado._embedded.venues[0].address.line1}</span>
                    </div>
                  )}

                  {eventoSeleccionado.priceRanges && (
                    <div className="detalle-item">
                      <strong>💰 Precio:</strong>
                      <span>
                        Desde {eventoSeleccionado.priceRanges[0].min}€ hasta {eventoSeleccionado.priceRanges[0].max}€
                      </span>
                    </div>
                  )}

                  {eventoSeleccionado.classifications?.[0] && (
                    <div className="detalle-item">
                      <strong>🎭 Categoría:</strong>
                      <span>
                        {eventoSeleccionado.classifications[0].segment?.name}
                        {eventoSeleccionado.classifications[0].genre?.name && 
                          ` • ${eventoSeleccionado.classifications[0].genre.name}`
                        }
                      </span>
                    </div>
                  )}
                </div>

                <a
                  href={eventoSeleccionado.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-comprar"
                >
                  🎫 Comprar Entradas
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Modal de detalles de venue */}
        {venueSeleccionado && (
          <div className="modal-overlay" onClick={this.cerrarDetallesVenue}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={this.cerrarDetallesVenue}>×</button>
              
              <div className="modal-imagen">
                <img
                  src={venueSeleccionado.images?.[0]?.url || 'https://via.placeholder.com/800x400'}
                  alt={venueSeleccionado.name}
                />
              </div>

              <div className="modal-info">
                <h2>{venueSeleccionado.name}</h2>

                <div className="modal-detalles">
                  <div className="detalle-item">
                    <strong>🆔 ID del Venue:</strong>
                    <span>{venueSeleccionado.id}</span>
                  </div>

                  <div className="detalle-item">
                    <strong>📍 Dirección:</strong>
                    <span>{venueSeleccionado.address?.line1 || 'No disponible'}</span>
                  </div>

                  <div className="detalle-item">
                    <strong>🏙️ Ciudad:</strong>
                    <span>{venueSeleccionado.city?.name || 'No disponible'}</span>
                  </div>

                  <div className="detalle-item">
                    <strong>🌍 País:</strong>
                    <span>{venueSeleccionado.country?.name || 'No disponible'}</span>
                  </div>

                  {venueSeleccionado.postalCode && (
                    <div className="detalle-item">
                      <strong>📮 Código Postal:</strong>
                      <span>{venueSeleccionado.postalCode}</span>
                    </div>
                  )}

                  {venueSeleccionado.timezone && (
                    <div className="detalle-item">
                      <strong>🕐 Zona Horaria:</strong>
                      <span>{venueSeleccionado.timezone}</span>
                    </div>
                  )}
                </div>

                {venueSeleccionado.url && (
                  <a
                    href={venueSeleccionado.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-comprar"
                  >
                    🔗 Ver más información
                  </a>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="footer">
          <p>Ejemplo de integración con API de Ticketmaster • Presentación de clase</p>
          <p>
            <a href="https://developer.ticketmaster.com/" target="_blank" rel="noopener noreferrer">
              API Documentation
            </a>
          </p>
        </footer>
      </div>
    );
  }
}

export default App;
