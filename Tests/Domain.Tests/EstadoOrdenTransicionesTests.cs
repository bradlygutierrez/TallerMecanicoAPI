using Domain.Entities;

namespace Domain.Tests;

public class EstadoOrdenTransicionesTests
{
    [Theory]
    [InlineData(EstadoOrdenIds.Pendiente, EstadoOrdenIds.EnProceso, true)]
    [InlineData(EstadoOrdenIds.Pendiente, EstadoOrdenIds.Cancelada, true)]
    [InlineData(EstadoOrdenIds.EnProceso, EstadoOrdenIds.Completada, true)]
    [InlineData(EstadoOrdenIds.EnProceso, EstadoOrdenIds.Cancelada, true)]
    [InlineData(EstadoOrdenIds.Pendiente, EstadoOrdenIds.Completada, false)]
    [InlineData(EstadoOrdenIds.Completada, EstadoOrdenIds.EnProceso, false)]
    [InlineData(EstadoOrdenIds.Cancelada, EstadoOrdenIds.Pendiente, false)]
    [InlineData(EstadoOrdenIds.EnProceso, EstadoOrdenIds.EnProceso, false)]
    public void PuedeCambiar_SigueElFlujo(int desde, int hacia, bool esperado) =>
        Assert.Equal(esperado, EstadoOrdenIds.PuedeCambiar(desde, hacia));
}
